import { parentPort, workerData } from "worker_threads";
import { hashPassword } from "../hash";
import { WorkerData } from "../types/workerData";

const { prefix, alphabet, hashes, pepperPosition, maxLength }: WorkerData =
  workerData;

// we store hashes in a set for O(1) lookup to achieve better performance
const target = new Set(hashes);
const found: Record<string, string> = {};
const pepper = pepperPosition === "prefix" ? "cajovna-2025-" : "-cajovna-2025";

async function brute(current: string): Promise<void> {
  // Stop if exceeded max length or all hashes found
  if (current.length > maxLength || target.size === 0) return;

  // main loop
  if (current.length > 0) {
    const hash = await hashPassword(current, pepper, pepperPosition);
    //console.log(`[TRY] ${current} => ${hash}`);
    // check if hash matches any target
    if (target.has(hash)) {
      found[hash] = current;
      // remove from target set to avoid duplicate work
      target.delete(hash);

      // report found password to main thread
      parentPort?.postMessage({
        type: "found",
        hash,
        password: current,
      });
    }
  }

  // recurse over alphabet
  for (const c of alphabet) {
    await brute(current + c);
  }
}

// start brute-forcing with the given prefix
(async () => {
  await brute(prefix);
  parentPort?.postMessage({ type: "done", found });
})();
