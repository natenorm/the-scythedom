import "server-only";
import { promises as fs } from "fs";
import path from "path";
import data from "@/data/questions.json";

export type Stance = "agree" | "disagree";

export interface Dilemma {
  id: string;
  title: string;
  scenario: string;
  prompt: string;
  guidance?: string;
}

const dilemmas = data as Dilemma[];

// Public reads come from the statically-imported JSON. This is bundled at
// build time, so it works identically in dev and on Vercel (no runtime file
// access, no file-tracing surprises) and lets pages be prerendered.
export function getDilemmas(): Dilemma[] {
  return dilemmas;
}

export function getDilemma(id: string): Dilemma | undefined {
  return dilemmas.find((d) => d.id === id);
}

// --- Dev-only authoring helpers (read/write the JSON on disk) ---
// These run only from the /author API route, which is blocked in production.

const DATA_PATH = path.join(process.cwd(), "data", "questions.json");

export async function readDilemmasFromDisk(): Promise<Dilemma[]> {
  const raw = await fs.readFile(DATA_PATH, "utf-8");
  return JSON.parse(raw) as Dilemma[];
}

export async function writeDilemmas(next: Dilemma[]): Promise<void> {
  const json = JSON.stringify(next, null, 2) + "\n";
  await fs.writeFile(DATA_PATH, json, "utf-8");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
