export function generatePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}): string {
  const { length, uppercase, lowercase, numbers, symbols } = options;
  let charset = "";
  if (uppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (lowercase) charset += "abcdefghijklmnopqrstuvwxyz";
  if (numbers) charset += "0123456789";
  if (symbols) charset += "!@#$%^&*()_+-=[]{}|;:,.<>?";
  if (!charset) charset = "abcdefghijklmnopqrstuvwxyz";
  let result = "";
  const arr = new Uint8Array(length);
  crypto.getRandomValues(arr);
  for (let i = 0; i < length; i++) {
    result += charset[arr[i] % charset.length];
  }
  return result;
}

export type StrengthLevel = "weak" | "medium" | "strong" | "very-strong";

export function checkPasswordStrength(password: string): {
  level: StrengthLevel;
  score: number;
  label: string;
  suggestions: string[];
} {
  let score = 0;
  const suggestions: string[] = [];
  if (!password) {
    return { level: "weak", score: 0, label: "Very Weak", suggestions: ["Enter a password to check"] };
  }
  if (password.length >= 8) score += 20;
  else suggestions.push("Use at least 8 characters");
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 20;
  else suggestions.push("Use both uppercase and lowercase");
  if (/\d/.test(password)) score += 20;
  else suggestions.push("Add numbers");
  if (/[^A-Za-z0-9]/.test(password)) score += 20;
  else suggestions.push("Add symbols (!@#$%^&*)");
  if (/(.)\1{2,}/.test(password)) suggestions.push("Avoid repeated characters");
  if (/^(123|abc|password|qwerty)/i.test(password)) suggestions.push("Avoid common patterns");
  score = Math.min(100, score);
  let level: StrengthLevel = "weak";
  let label = "Weak";
  if (score >= 80) {
    level = "very-strong";
    label = "Very Strong";
  } else if (score >= 60) {
    level = "strong";
    label = "Strong";
  } else if (score >= 40) {
    level = "medium";
    label = "Medium";
  } else {
    level = "weak";
    label = "Weak";
  }
  return { level, score, label, suggestions };
}

export function estimateCrackTime(score: number): string {
  if (score < 20) return "Instantly";
  if (score < 40) return "Seconds";
  if (score < 60) return "Hours to days";
  if (score < 80) return "Months to years";
  return "Centuries";
}
