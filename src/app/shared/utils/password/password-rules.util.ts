export function passwordRules(value: string) {
  return {
    minLength: value.length >= 8,
    upperCase: /[A-Z]/.test(value),
    lowerCase: /[a-z]/.test(value),
    number: /\d/.test(value),
    symbol: /[\W_]/.test(value),
  };
}

export function passwordStrength(value: string): number {
  const rules = passwordRules(value);
  return Object.values(rules).filter(Boolean).length;
}
