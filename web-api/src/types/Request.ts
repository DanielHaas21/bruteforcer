import { PepperPos } from "./pepperPos";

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