import { PepperPos } from "./pepperPos";

/**
 * Represents the data sent to the worker for processing
 */
export interface WorkerData {
  prefix: string;
  alphabet: string;
  hashes: string[];
  maxLength: number;
  pepperPosition: PepperPos;
}
