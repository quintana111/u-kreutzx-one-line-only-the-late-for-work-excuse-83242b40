// One-line late-for-work excuse — writes the locked entry text, nothing else.
// Node 22, stdlib only. Output path: MAKEFUN_OUTPUT_DIR > OUTPUT_PATH >
// argv[2] (dir -> entry.txt, file -> as given) > /output/entry.txt.

import { writeFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const FRAGMENTS: readonly string[] = [
  "The GPS sent me to the wrong office,",
  " and their coffee was better,",
  " so I stayed for one meeting.",
];

function entryText(): string {
  return FRAGMENTS.reduce((acc, piece) => acc + piece, "");
}

function fromEnv(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
}

function pickTarget(): string {
  const outDir = fromEnv("MAKEFUN_OUTPUT_DIR");
  if (outDir !== undefined) {
    return join(resolve(HERE, outDir), "entry.txt");
  }

  const outPath = fromEnv("OUTPUT_PATH");
  if (outPath !== undefined) {
    return isAbsolute(outPath) ? outPath : resolve(HERE, outPath);
  }

  const arg = process.argv[2];
  if (arg !== undefined && arg.trim().length > 0) {
    const candidate = isAbsolute(arg) ? arg : resolve(HERE, arg);
    let looksLikeDir = false;
    try {
      looksLikeDir = existsSync(candidate) && statSync(candidate).isDirectory();
    } catch {
      looksLikeDir = false;
    }
    if (looksLikeDir || arg.endsWith("/") || !arg.includes(".")) {
      return join(candidate, "entry.txt");
    }
    return candidate;
  }

  return "/output/entry.txt";
}

const target = pickTarget();
writeFileSync(target, entryText(), "utf8");
