export function isValidEmail(email: string): boolean {
  return /^[\w.-]+@[\w.-]+\.\w+$/.test(email);
}

export function isPositiveNumber(amount: number): boolean {
  return !isNaN(amount) && amount > 0;
}
