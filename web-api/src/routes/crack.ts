import { Router } from "express";
import { Worker } from "worker_threads";
import os from "os";
import path from "path";
import { buildAlphabet } from "../buildAlphabet";
import { appendFile } from "fs";
import { CrackRequest } from "../types/Request";

const router: Router = Router();

// POST /crack
router.post("/", async (req, res) => {
  // data from req
  const {
    hashes,
    alphabet: alphabetCfg,
    pepperPosition,
    maxLength,
  }: CrackRequest = req.body;

  console.log("[CRACK REQUEST]", { hashes, alphabetCfg, pepperPosition });

  // validation
  // empty hashes
  if (!Array.isArray(hashes) || hashes.length === 0) {
    return res.status(400).json({ error: "Empty hash list" });
  }
  // valid pepper position
  if (!["prefix", "suffix"].includes(pepperPosition)) {
    return res.status(400).json({ error: "Invalid pepper position" });
  }

  // valid hash format
  const hashRegex = /^[0-9a-fA-F]{64}$/;
  if (!hashes.every((h) => hashRegex.test(h))) {
    return res.status(400).json({ error: "Invalid hash format" });
  }

  // aplhabet build
  let alphabet: string;
  try {
    alphabet = buildAlphabet(alphabetCfg);
  } catch (e) {
    return res.status(400).json({ error: "Invalid alphabet config" });
  }

  // ---------- workers ----------

  // we create as many workers as CPU cores
  const cpuCount = Math.min(os.cpus().length, alphabet.length);
  const results: Record<string, string> = {};

  // spawn workers
  let finished = 0;
  const workers: Worker[] = [];
  // we loop over cpuCount to create that many workers
  for (let i = 0; i < cpuCount; i++) {
    // worker
    const workerPath = path.resolve("dist/workers/bruteforce.worker.js");
    const worker = new Worker(workerPath, {
      workerData: {
        workerIndex: i, // each worker gets its index
        workerCount: cpuCount, // total number of workers
        alphabet,
        hashes,
        pepperPosition,
        maxLength,
      },
    });
    workers.push(worker);

    let responded = false; // to avoid multiple responses
    worker.on("message", async (msg) => {
      if (responded) return; // we hard stop if all hashes are cracked

      // hande found password
      if (msg.type === "found") {
        console.log(`[FOUND] ${msg.hash} = ${msg.password}`);

        results[msg.hash] = msg.password;

        const LOG_PATH = path.resolve(process.cwd(), "LOGS.txt");
        const logMsg = `${msg.hash} : ${
          msg.password
        }\n at ${new Date().toLocaleDateString("cs-CZ")} ${
          new Date().getHours() +
          ":" +
          new Date().getMinutes() +
          ":" +
          new Date().getSeconds()
        }\n`;

        await appendFile(LOG_PATH, logMsg, (err) => {
          if (err) console.error("Error writing to file", err);
        });
        // all hashes cracked? if yes stop all workers and respond
        if (Object.keys(results).length === hashes.length && !responded) {
          responded = true;
          // we dont terminate workers forcefully, we just send them a cancel message
          for (const w of workers) {
            w.postMessage({ type: "cancel" });
          }

          res.json({ cracked: results });
        }
      }

      // happens if workers cant find any more passwords so let them finish naturally
      if (msg.type === "done") {
        finished++;
        console.log(`[WORKER DONE] Finished workers: ${finished}/${cpuCount}`);

        if (!responded && finished === cpuCount) {
          responded = true;
          res.json({ cracked: results });
        }
      }
    });

    worker.on("error", (err) => {
      console.error("Worker error", err);
    });
  }
});

export default router;
