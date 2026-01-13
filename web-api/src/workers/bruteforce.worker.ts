import { parentPort, workerData } from "worker_threads";
import { hashPassword } from "../hash";
import { WorkerData } from "../types/workerData";

const {
  workerIndex,
  workerCount,
  alphabet,
  hashes,
  pepperPosition,
  maxLength,
}: WorkerData = workerData;

const target = new Set(hashes);
const found: Record<string, string> = {};
const pepper = 
  pepperPosition === "prefix"
    ? "cajovna-2025-"
    : "-cajovna-2025";

let cancelled = false; // cancellation flag

// sent from main thread to cancel processing
parentPort?.on("message", (msg) => {
  if (msg.type === "cancel") cancelled = true;
});

async function brute(current: string): Promise<void> {
  if (cancelled) return;
  if (current.length > maxLength || target.size === 0) return;

  if (current.length > 0) {
    const hash = await hashPassword(current, pepper, pepperPosition);

    if (target.has(hash)) {
      found[hash] = current;
      target.delete(hash);

      parentPort?.postMessage({
        type: "found",
        hash,
        password: current,
      });
    }
  }

  for (const c of alphabet) {
    if (cancelled) return;
    await brute(current + c);
  }
}

async function run() {
  // we spread the initial characters among workers so that each worker starts with different characters and the entire alphabet is covered
  for ( 
    let i = workerIndex; // start at worker index
    i < alphabet.length;
    i += workerCount
  ) {
    if (cancelled) break;
    await brute(alphabet[i]!); // start brute forcing with the given character
  }

  parentPort?.postMessage({ type: "done", found });
}

run();
