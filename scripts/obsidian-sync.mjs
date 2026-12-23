// One-way sync: selected notes in the Obsidian library -> content/ snapshots in this repo.
// The Obsidian library is never modified. See README.md, section «Редактирование через Obsidian».
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const INDEX_FILE = '00_Индекс.md';
const CONFIG_PATH = process.env.DEF_INFO_SYNC_CONFIG
	? path.resolve(process.env.DEF_INFO_SYNC_CONFIG)
	: path.join(ROOT, 'obsidian-sync.config.json');

const args = new Set(process.argv.slice(2));
const allowed = new Set(['--dev', '--publish', '--yes', '--dry-run', '--no-open', '--help']);
for (const arg of args) {
	if (!allowed.has(arg)) fail('Неизвестный параметр: ' + arg + '. Используйте --help.');
}
if (args.has('--dev') && args.has('--publish')) fail('--dev и --publish нельзя сочетать.');
if (args.has('--help')) {
	console.log('node scripts/obsidian-sync.mjs             синхронизировать и пересобрать контент');
	console.log('node scripts/obsidian-sync.mjs --dev       следить за Obsidian и запустить сайт');
	console.log('node scripts/obsidian-sync.mjs --publish   проверить сборку, закоммитить и отправить');
	process.exit(0);
}
const DRY_RUN = args.has('--dry-run');
const ASSUME_YES = args.has('--yes');
if ((DRY_RUN || ASSUME_YES) && !args.has('--publish')) fail('--dry-run и --yes используются только вместе с --publish.');

function fail(message) {
	console.error('Ошибка: ' + message);
	process.exit(1);
}

function loadConfig() {
	let raw;
	try {
		raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8').replace(/^\uFEFF/, ''));
	} catch (error) {
		fail('не удалось прочитать ' + CONFIG_PATH + ': ' + error.message);
	}
	const sourceRaw = process.env.OBSIDIAN_LIBRARY || raw.sourcePath;
	if (typeof sourceRaw !== 'string' || !sourceRaw.trim()) fail('в конфиге не указан sourcePath.');
	const sourcePath = path.resolve(ROOT, sourceRaw);
	if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isDirectory()) {
		fail('папка библиотеки Obsidian не найдена: ' + sourcePath);
	}
	if (sourcePath.toLowerCase() === CONTENT_DIR.toLowerCase()) {
		fail('sourcePath указывает на content/ репозитория; нужна отдельная папка Obsidian.');
	}
	if (!Array.isArray(raw.include) || raw.include.length === 0 || raw.include.some((title) => typeof title !== 'string' || !title.trim())) {
		fail('include в конфиге должен быть непустым списком названий заметок без .md.');
	}
	const include = [...new Set(raw.include.map((title) => title.trim()))];
	for (const title of include) {
		if (/[\\/]/.test(title) || title === '.md') fail('название заметки в include не должно содержать путь: ' + title);
	}
	const indexName = typeof raw.index === 'string' && raw.index ? raw.index : INDEX_FILE;
	if (path.basename(indexName) !== indexName || !indexName.endsWith('.md')) fail('index должен быть именем .md-файла в корне библиотеки.');
	return { sourcePath, include, indexName };
}

function walk(dir, filter = () => true) {
	const files = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			if (entry.name === '.obsidian' || entry.name === '.trash' || entry.name === '.git') continue;
			files.push(...walk(full, filter));
		} else if (entry.isFile() && filter(full)) {
			files.push(full);
		}
	}
	return files;
}

const isMarkdown = (file) => file.toLowerCase().endsWith('.md');
const titleOf = (file) => path.basename(file, path.extname(file));

function readSourceNotes(sourcePath, indexName) {
	const map = new Map();
	for (const file of walk(sourcePath, isMarkdown)) {
		if (path.dirname(file) === sourcePath && path.basename(file) === indexName) continue;
		const title = titleOf(file);
		if (map.has(title)) {
			throw new Error('в библиотеке две заметки с названием «' + title + '»: ' + path.relative(sourcePath, map.get(title)) + ' и ' + path.relative(sourcePath, file) + '. Переименуйте одну.');
		}
		map.set(title, file);
	}
	return map;
}

function readExistingNotes() {
	const map = new Map();
	if (!fs.existsSync(CONTENT_DIR)) return map;
	for (const entry of fs.readdirSync(CONTENT_DIR, { withFileTypes: true })) {
		if (!entry.isDirectory() || !/^\d+_/.test(entry.name)) continue;
		for (const file of walk(path.join(CONTENT_DIR, entry.name), isMarkdown)) {
			map.set(titleOf(file), { file, rel: path.relative(CONTENT_DIR, file) });
		}
	}
	return map;
}

function atomicWrite(dest, bytes) {
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	const temp = dest + '.sync-tmp-' + process.pid;
	try {
		fs.writeFileSync(temp, bytes);
		fs.renameSync(temp, dest);
	} catch (error) {
		fs.rmSync(temp, { force: true });
		throw error;
	}
}

function syncNotes(config) {
	const { sourcePath, include, indexName } = config;
	const sourceNotes = readSourceNotes(sourcePath, indexName);
	const existingByTitle = readExistingNotes();
	const sourceIndex = path.join(sourcePath, indexName);
	if (!fs.existsSync(sourceIndex)) throw new Error('в библиотеке нет индекса: ' + sourceIndex);

	const missing = include.filter((title) => !sourceNotes.has(title));
	if (missing.length) {
		throw new Error('в библиотеке не найдены заметки из include:\n  — ' + missing.join('\n  — ') + '\nПроверьте названия или обновите obsidian-sync.config.json. Файлы сайта не изменялись.');
	}

	const includeSet = new Set(include);
	const plan = [{ label: INDEX_FILE, src: sourceIndex, dest: path.join(CONTENT_DIR, INDEX_FILE) }];
	const destinations = new Set([plan[0].dest.toLowerCase()]);
	for (const title of include) {
		const src = sourceNotes.get(title);
		// Existing snapshot locations are kept, so the demo's folder names do not change.
		const rel = existingByTitle.get(title)?.rel ?? path.relative(sourcePath, src);
		const dest = path.join(CONTENT_DIR, rel);
		if (!dest.startsWith(CONTENT_DIR + path.sep) || !isMarkdown(dest)) throw new Error('некорректный путь назначения: ' + dest);
		if (destinations.has(dest.toLowerCase())) throw new Error('два выбранных файла ведут в один путь: ' + rel);
		destinations.add(dest.toLowerCase());
		const bytes = fs.readFileSync(src);
		if (bytes.length === 0) throw new Error('пустой файл заметки: ' + src);
		plan.push({ label: title + '.md', src, dest, bytes });
	}

	const changed = [];
	let unchanged = 0;
	for (const item of plan) {
		const bytes = item.bytes ?? fs.readFileSync(item.src);
		let old = null;
		try { old = fs.readFileSync(item.dest); } catch (error) { if (error.code !== 'ENOENT') throw error; }
		if (old && old.equals(bytes)) { unchanged++; continue; }
		atomicWrite(item.dest, bytes);
		changed.push(item.label);
	}

	const removed = [];
	for (const [title, entry] of existingByTitle) {
		if (includeSet.has(title)) continue;
		fs.rmSync(entry.file, { force: true });
		removed.push(entry.rel);
		const dir = path.dirname(entry.file);
		if (dir !== CONTENT_DIR && fs.readdirSync(dir).length === 0) {
			try { fs.rmdirSync(dir); } catch { /* another process may be using it */ }
		}
	}
	return { changed, unchanged, removed };
}

function report(result, { showUnchanged = true } = {}) {
	console.log('[Obsidian → сайт] Обновлено: ' + result.changed.length + ', без изменений: ' + result.unchanged + ', удалено: ' + result.removed.length + '.');
	for (const label of result.changed) console.log('  изменён  ' + label);
	for (const label of result.removed) console.log('  удалён   ' + label);
	if (showUnchanged && result.changed.length === 0 && result.removed.length === 0) console.log('  Содержимое сайта уже совпадает с библиотекой Obsidian.');
}

function npmCommand() {
	return process.platform === 'win32' ? 'npm.cmd' : 'npm';
}

function npmInvocation(npmArgs) {
	// Run npm's JavaScript entry point via node directly: no shell quoting and no
	// DEP0190 warning for arguments passed together with shell:true.
	const candidates = [
		process.env.npm_execpath,
		path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
	];
	const cli = candidates.find((candidate) => candidate && candidate.endsWith('.js') && fs.existsSync(candidate));
	if (cli) return { command: process.execPath, args: [cli, ...npmArgs], shell: false };
	const command = npmCommand();
	return { command, args: npmArgs, shell: process.platform === 'win32' };
}

function runNpm(npmArgs, { inherited = true } = {}) {
	const invocation = npmInvocation(npmArgs);
	const result = spawnSync(invocation.command, invocation.args, {
		cwd: ROOT,
		stdio: inherited ? 'inherit' : 'pipe',
		encoding: 'utf8',
		shell: invocation.shell
	});
	if (result.error) console.error('Не удалось запустить npm: ' + result.error.message);
	return result.status === 0;
}

function contentBuild() {
	console.log('[Obsidian] Пересобираю HTML заметок…');
	const result = spawnSync(process.execPath, [path.join(HERE, 'build-content.mjs')], { cwd: ROOT, stdio: 'inherit' });
	if (result.error) console.error('Не удалось пересобрать контент: ' + result.error.message);
	return result.status === 0;
}

function startDev() {
	const config = loadConfig();
	console.log('[Obsidian] Библиотека: ' + config.sourcePath);
	const first = syncNotes(config);
	report(first);

	let timer = null;
	let busy = false;
	let again = false;
	const refresh = () => {
		if (busy) { again = true; return; }
		busy = true;
		try {
			do {
				again = false;
				const result = syncNotes(config);
				if (result.changed.length || result.removed.length) {
					console.log('\n[Obsidian] Заметки изменились.');
					report(result);
					if (!contentBuild()) console.error('[Obsidian] Ошибка конвертации. Исправьте заметку — следующая синхронизация повторит сборку.');
					else console.log('[Obsidian] Готово. Сайт обновляется в браузере.');
				}
			} while (again);
		} catch (error) {
			console.error('[Obsidian] ' + error.message);
		} finally {
			busy = false;
		}
	};
	let watcher;
	try {
		watcher = fs.watch(config.sourcePath, { recursive: true }, (_event, filename) => {
			if (filename && !String(filename).toLowerCase().endsWith('.md')) return;
			clearTimeout(timer);
			timer = setTimeout(refresh, 500);
		});
	} catch (error) {
		fail('не удалось следить за папкой Obsidian: ' + error.message);
	}
	watcher.on('error', (error) => console.error('[Obsidian] Наблюдатель: ' + error.message));
	console.log('[Obsidian] Слежу за изменениями. Сохраните заметку в Obsidian. Ctrl+C — остановить.');

	const devArgs = ['run', 'dev'];
	if (!args.has('--no-open')) devArgs.push('--', '--open');
	const invocation = npmInvocation(devArgs);
	const child = spawn(invocation.command, invocation.args, { cwd: ROOT, stdio: 'inherit', shell: invocation.shell });
	const stop = () => { clearTimeout(timer); watcher.close(); };
	child.on('error', (error) => { stop(); console.error('[Obsidian] Не удалось запустить сайт: ' + error.message); process.exit(1); });
	child.on('exit', (code) => { stop(); process.exit(code ?? 1); });
}

function git(gitArgs, { inherited = false } = {}) {
	const result = spawnSync('git', ['-c', 'core.quotepath=false', ...gitArgs], {
		cwd: ROOT,
		encoding: 'utf8',
		stdio: inherited ? 'inherit' : 'pipe'
	});
	return result;
}

async function publish() {
	const config = loadConfig();
	const result = syncNotes(config);
	report(result);
	// A previous sync (or the live watcher) may already have updated content/, so
	// publication is decided by Git state, not only by what this run copied.
	const status = git(['status', '--porcelain=v1', '--', 'content']);
	if (status.error || status.status !== 0) fail('не удалось проверить изменения Git: ' + (status.error?.message ?? status.stderr).trim());
	if (!status.stdout.trim()) {
		console.log('[Публикация] Изменений в content/ нет — публиковать нечего.');
		return;
	}
	console.log('\n[Публикация] Проверяю сборку сайта…');
	if (!runNpm(['run', 'build'])) fail('сборка не удалась. Исправьте ошибку и повторите; изменения в content/ сохранены, коммит не создан.');
	console.log('\nИзменения для публикации:');
	const diffStat = git(['diff', '--stat', '--', 'content']);
	if (diffStat.status === 0 && diffStat.stdout.trim()) console.log(diffStat.stdout.trim());
	else console.log(status.stdout.trim());
	if (DRY_RUN) {
		console.log('\n[Публикация] Пробный запуск: commit и push не выполнялись.');
		return;
	}
	if (!ASSUME_YES) {
		if (!process.stdin.isTTY) fail('для неинтерактивного запуска добавьте --yes.');
		const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
		const answer = (await rl.question('\nОтправить изменения на GitHub Pages? [y/д — да, Enter — нет]: ')).trim().toLowerCase();
		rl.close();
		if (answer !== 'y' && answer !== 'yes' && answer !== 'д' && answer !== 'да') {
			console.log('[Публикация] Отменено. Изменения остались в content/ и могут быть закоммичены вручную.');
			return;
		}
	}
	const add = git(['add', '-A', '--', 'content']);
	if (add.status !== 0) fail('не удалось добавить content/ в индекс Git: ' + add.stderr.trim());
	const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Novosibirsk' }).slice(0, 16);
	const message = 'content: sync Obsidian notes (' + stamp + ')';
	const commit = git(['commit', '-m', message, '--', 'content']);
	if (commit.status !== 0) fail('не удалось создать коммит: ' + (commit.stderr || commit.stdout).trim());
	console.log('[Публикация] Коммит создан: ' + message);
	const push = git(['push', 'origin', 'HEAD'], { inherited: true });
	if (push.status !== 0) fail('не удалось отправить коммит в origin. Он сохранён локально; проверьте подключение к GitHub и выполните git push.');
	console.log('[Публикация] Отправлено. GitHub Actions запустит сборку и обновит сайт через несколько минут.');
}

try {
	if (args.has('--dev')) {
		startDev();
	} else if (args.has('--publish')) {
		await publish();
	} else {
		const config = loadConfig();
		console.log('[Obsidian] Библиотека: ' + config.sourcePath);
		const result = syncNotes(config);
		report(result);
		if (result.changed.length || result.removed.length) {
			if (!contentBuild()) process.exitCode = 1;
		}
	}
} catch (error) {
	fail(error.message);
}
