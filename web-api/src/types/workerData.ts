import { PepperPos } from "./pepperPos";

/**
 * Represents the data sent to the worker for processing
 */
export interface WorkerData {
  workerIndex: number;
  workerCount: number;
  alphabet: string;
  hashes: string[];
  maxLength: number;
  pepperPosition: PepperPos;
}
