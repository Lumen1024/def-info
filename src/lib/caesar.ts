// Классический алфавит шифра Цезаря: 32 русские буквы, без Ё.
export const ALPHABET = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
export const ALPHABET_SIZE = ALPHABET.length;
export const DIGITS = '0123456789';

/** Shifts letters of the Russian alphabet by `key` positions (positive = encrypt). */
export function shiftRussian(text: string, key: number): string {
	const k = ((key % ALPHABET_SIZE) + ALPHABET_SIZE) % ALPHABET_SIZE;
	return [...text]
		.map((ch) => {
			const upper = ch.toLocaleUpperCase('ru');
			const index = ALPHABET.indexOf(upper);
			if (index === -1) return ch;
			const shifted = ALPHABET[(index + k) % ALPHABET_SIZE];
			return ch === upper ? shifted : shifted.toLocaleLowerCase('ru');
		})
		.join('');
}

/** Shifts decimal digits by `key` modulo 10, as in the "digital lock" example. */
export function shiftDigits(text: string, key: number): string {
	const k = ((key % 10) + 10) % 10;
	return [...text]
		.map((ch) => {
			const index = DIGITS.indexOf(ch);
			return index === -1 ? ch : DIGITS[(index + k) % 10];
		})
		.join('');
}
