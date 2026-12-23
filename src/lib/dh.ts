// Small-number helpers for the Diffie-Hellman learning model.
// The demo deliberately uses tiny primes so every intermediate value fits on screen.

export const DEMO_PRIMES = [23, 31, 43, 61, 79] as const;

export function isPrime(value: number): boolean {
	if (!Number.isInteger(value) || value < 2) return false;
	if (value === 2) return true;
	if (value % 2 === 0) return false;
	for (let divisor = 3; divisor * divisor <= value; divisor += 2) {
		if (value % divisor === 0) return false;
	}
	return true;
}

/** Unique prime divisors of n (trial division is enough for this demo). */
export function primeFactors(value: number): number[] {
	const factors: number[] = [];
	let rest = value;
	for (let divisor = 2; divisor * divisor <= rest; divisor += 1) {
		if (rest % divisor !== 0) continue;
		factors.push(divisor);
		while (rest % divisor === 0) rest /= divisor;
	}
	if (rest > 1) factors.push(rest);
	return factors;
}

/**
 * All primitive roots modulo a prime p, in ascending order.
 * g is primitive iff g^((p-1)/q) != 1 (mod p) for every prime q | (p-1).
 */
export function primitiveRoots(p: number): number[] {
	if (!isPrime(p)) return [];
	const factors = primeFactors(p - 1);
	const roots: number[] = [];
	for (let g = 2; g < p; g += 1) {
		if (factors.every((q) => modPow(g, (p - 1) / q, p) !== 1)) roots.push(g);
	}
	return roots;
}

/** Fast exponentiation for non-negative integer exponents modulo a positive integer. */
export function modPow(base: number, exponent: number, modulus: number): number {
	if (!Number.isInteger(exponent) || exponent < 0) {
		throw new RangeError('Exponent must be a non-negative integer');
	}
	if (!Number.isInteger(modulus) || modulus <= 0) {
		throw new RangeError('Modulus must be a positive integer');
	}
	let result = 1 % modulus;
	let b = ((base % modulus) + modulus) % modulus;
	let e = exponent;
	while (e > 0) {
		if (e % 2 === 1) result = (result * b) % modulus;
		b = (b * b) % modulus;
		e = Math.floor(e / 2);
	}
	return result;
}
