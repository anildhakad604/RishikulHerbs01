import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");

// Appends a record to data/<file>.jsonl (works on any Node host with a writable disk)
// and, if ORDER_WEBHOOK_URL is set, forwards it there too (e.g. a Google Apps Script
// web-app that writes into a Google Sheet, like the original site does).
export async function saveRecord(file: string, record: Record<string, unknown>) {
  const row = { ...record, _type: file, _at: new Date().toISOString() };
  try {
    await mkdir(DATA_DIR, { recursive: true });
    await appendFile(path.join(DATA_DIR, `${file}.jsonl`), JSON.stringify(row) + "\n", "utf8");
  } catch (err) {
    console.error(`[store] could not write ${file}:`, err);
  }
  const hook = process.env.ORDER_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(row) });
    } catch (err) {
      console.error("[store] webhook failed:", err);
    }
  }
}

export function str(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
