// Entry gate: write exactly one funny line (1-160 characters, valid UTF-8,
// no embedded line breaks) to entry.txt, followed by a single newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

const LINE: string =
  "My resolution was to gossip less. By 12:10 I had told three people, in confidence, exactly who else had already broken theirs.";

function fail(message: string): never {
  console.error("Error: " + message);
  process.exit(1);
}

function validate(text: string): void {
  const length: number = [...text].length;
  if (length < 1 || length > 160) {
    fail("entry text must be 1-160 characters, got " + String(length) + ".");
  }
  if (text.trim().length === 0) {
    fail("entry text must not be only whitespace.");
  }
  if (text !== text.trim()) {
    fail("entry text must not start or end with whitespace.");
  }
  for (const char of text) {
    const code: number = char.codePointAt(0) as number;
    if (code >= 0xd800 && code <= 0xdfff) {
      fail("entry text must be valid UTF-8 text.");
    }
    if (code === 10 || code === 13) {
      fail("entry text must be a single line without embedded line breaks.");
    }
    if (code < 32 || code === 127) {
      fail("entry text must not contain control characters.");
    }
  }
  const roundTrip: string = Buffer.from(text, "utf8").toString("utf8");
  if (roundTrip !== text) {
    fail("entry text must be valid UTF-8 text.");
  }
}

function resolveOutputDir(): string {
  const fromEnv: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv.trim().length > 0) {
    return isAbsolute(fromEnv) ? fromEnv : resolve(fromEnv);
  }
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    return resolve("./output");
  }
}

function main(): void {
  validate(LINE);
  const outputDir: string = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const outputPath: string = join(outputDir, "entry.txt");
  const newline: string = String.fromCharCode(10);
  writeFileSync(outputPath, LINE + newline, "utf8");
  console.log("Wrote " + outputPath);
}

main();
