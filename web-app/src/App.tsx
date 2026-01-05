import { useState } from "react";
import clsx from "clsx";
import { Checkbox } from "./components/Checkbox";
import "./index.css";
import { HashElement } from "./components/HashElement";
import type { PepperPos } from "./types/pepperPos";
import { crackHashes } from "./api/Crack";
import { Button } from "./components/Button";

function App() {
  const [hashes, setHashes] = useState<string[]>([]); // all added hashesh
  const [hash, setHash] = useState<string>(""); // current input
  const [maxLength, setMaxLength] = useState<number>(4);
  // flags
  const [allowNumbers, setAllowNumbers] = useState<boolean>(false);
  const [allowUppercase, setAllowUppercase] = useState<boolean>(false);
  const [allowSpecial, setAllowSpecial] = useState<boolean>(false);
  const [pepperPos, setPepperPos] = useState<PepperPos>("prefix");

  // api flags
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<Record<string, string>>({});
  const [responseReceived, setResponseReceived] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // main handler
  const handleCrack = async () => {
    setErrorMsg("");
    setLoading(true);
    setResponseReceived(false);
    setResults({});
    try {
      const alphabet = {
        lowercase: true,
        uppercase: allowUppercase,
        digits: allowNumbers,
        special: allowSpecial,
      };

      const verifiedLength = maxLength && maxLength >= 1 ? maxLength : 4; // ensure min is at least 1

      const cracked = await crackHashes({
        hashes,
        alphabet,
        pepperPosition: pepperPos,
        maxLength: verifiedLength,
      });

      console.log("[CRACKED]", cracked);

      setResults(cracked);
      setResponseReceived(true);
    } catch (err: any) {
      setErrorMsg(err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // add hash handler
  const addHash = () => {
    const trimmed = hash.trim();

    if (!trimmed) return;
    setHashes((s) => [...s, trimmed]);
    setHash("");
  };

  // remove hash handler
  const removeHash = (index: number) => {
    setHashes((s) => s.filter((_, i) => i !== index));
  };

  const MappedHashes = hashes.map((h, i) => (
    <HashElement hash={h} onRemove={() => removeHash(i)} key={i}></HashElement>
  ));

  const crackedCount = Object.values(results).filter(Boolean).length;

  const Results = (
    <div className="mt-4">
      <h4 className="text-sm font-medium text-slate-700 mb-2">Results</h4>
      <ul className="text-sm">
        {hashes.map((h) => (
          <li key={h} className="mb-1">
            <span className="font-mono text-xs text-slate-600">{h}:</span>&nbsp;
            {results[h] ? (
              <span className="font-semibold">{results[h]}</span>
            ) : (
              <span className="text-slate-400">not cracked</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex items-start justify-center py-12 px-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg p-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">BruteForcer</h1>
          <p className="text-sm text-slate-500 mt-1">
            Add hashes and configure options to start cracking.
          </p>
        </header>

        {/* Hash Input*/}
        <section className="mb-6">
          <label htmlFor="hash-input" className="sr-only">
            Hash
          </label>
          <div className="flex gap-3">
            <input
              id="hash-input"
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              placeholder="Paste a hash and press Add"
              className="flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            <Button onClick={addHash} disabled={!hash.trim()}>
              Add
            </Button>
          </div>

          {/* Added Hashes*/}
          <div className="mt-3 flex flex-wrap gap-2">
            {hashes.length === 0 && (
              <div className="text-sm text-slate-400">No hashes added yet.</div>
            )}
            {MappedHashes}
          </div>
        </section>

        {/* Options */}
        <section className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-2">
              Character sets
            </h3>
            <div className="flex flex-col gap-2">
              <Checkbox
                label="Allow Numbers"
                checked={allowNumbers}
                onChange={setAllowNumbers}
              />
              <Checkbox
                label="Allow Uppercase"
                checked={allowUppercase}
                onChange={setAllowUppercase}
              />
              <Checkbox
                label="Allow Special Characters"
                checked={allowSpecial}
                onChange={setAllowSpecial}
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-2">
              Pepper position
            </h3>
            <div className="inline-flex rounded-md bg-slate-100 p-1 gap-1">
              <button
                type="button"
                onClick={() => setPepperPos("prefix")}
                className={clsx(
                  "px-3 py-1 text-sm rounded-md transition",
                  pepperPos === "prefix"
                    ? "bg-white shadow text-slate-900"
                    : "text-slate-600 hover:bg-white/50"
                )}
              >
                Prefix
              </button>
              <button
                type="button"
                onClick={() => setPepperPos("suffix")}
                className={clsx(
                  "px-3 py-1 text-sm rounded-md transition",
                  pepperPos === "suffix"
                    ? "bg-white shadow text-slate-900"
                    : "text-slate-600 hover:bg-white/50"
                )}
              >
                Suffix
              </button>
            </div>
            <h3 className="text-sm font-medium text-slate-700 mb-2">
              Max length
            </h3>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              id="length-input"
              value={maxLength}
              onChange={(e) => setMaxLength(Number(e.target.value))}
              placeholder="Enter max length"
              className="flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </section>

        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Ready to attempt cracking {hashes.length} hash
            {hashes.length !== 1 ? "es" : ""}.
          </p>

          <Button
            onClick={handleCrack}
            disabled={hashes.length === 0 || loading}
          >
            {loading ? "Cracking..." : "Crack Hashes"}
          </Button>
        </div>

        {errorMsg && (
          <div className="text-sm text-red-600 mt-2">{errorMsg}</div>
        )}

        {responseReceived && (
          <div className="mt-4">
            <div className="text-sm text-slate-600 mb-2">
              Managed to crack {crackedCount}/{hashes.length} passwords
            </div>
            {Results}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
