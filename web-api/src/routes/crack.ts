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
  const { hashes, alphabet: alphabetCfg, pepperPosition, maxLength } : CrackRequest = req.body;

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

  // we create as many workers as CPU cores (capped by alphabet length)
  const cpuCount = Math.min(os.cpus().length, alphabet.length);
  const results: Record<string, string> = {};

  // spawn workers
  let finished = 0;
  const workers: Worker[] = [];
  // we loop over the first N characters of the alphabet to assign as prefixes
  for (let i = 0; i < cpuCount; i++) {
    // worker 
    const worker = new Worker(
      path.resolve("dist/workers/bruteforce.worker.js"),
      {
        workerData: {
          prefix: alphabet[i],
          alphabet,
          hashes,
          pepperPosition,
          maxLength,
        },
      }
    );
    workers.push(worker);

    let responded = false;
    worker.on("message", (msg) => {
      if (responded) return; // we hard stop if all hashes are cracked

      // hande found password
      if (msg.type === "found") {
        console.log(`[FOUND] ${msg.hash} = ${msg.password}`);

        results[msg.hash] = msg.password;

        appendFile("../LOGS.txt", `${msg.hash} : ${msg.password}\n`, (err) => {
          if (err) console.error("Error writing to file", err);
        });
        // all hashes cracked? if yes stop all workers and respond
        if (Object.keys(results).length === hashes.length) {
          console.log("[ALL HASHES CRACKED]");
          responded = true;

          for (const w of workers) {
            w.terminate();
          }

          res.json({ cracked: results });
        }
      }

      // happens if a worker cant find any more passwords so let them finish naturally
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
