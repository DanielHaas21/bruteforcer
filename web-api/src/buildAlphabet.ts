export interface AlphabetConfig {
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  special: boolean;
}
// Predefined character sets 
const SETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  special: "!@#$%^&*()-_=+[]{};:,.<>?"
};

// Build the alphabet string based on the provided configuration
export function buildAlphabet(cfg: AlphabetConfig): string {
  let alphabet = "";

  if (cfg.lowercase) alphabet += SETS.lowercase;
  if (cfg.uppercase) alphabet += SETS.uppercase;
  if (cfg.digits) alphabet += SETS.digits;
  if (cfg.special) alphabet += SETS.special;

  if (!alphabet.length) {
    throw new Error("Alphabet must not be empty");
  }

  return alphabet;
}
