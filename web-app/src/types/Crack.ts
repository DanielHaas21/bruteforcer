import type { PepperPos } from "./pepperPos";

/* Various types for crack req and res */

export interface AlphabetConfig {
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  special: boolean;
}

export interface CrackRequest {
  hashes: string[];
  alphabet: AlphabetConfig;
  maxLength: number;
  pepperPosition: PepperPos;
}

export interface CrackResponse {
  cracked: Record<string, string>;
}
