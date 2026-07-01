import type { TutorialVideo } from "./videos";

const KEY = "custom_tutorials_v1";

export interface CustomTutorial extends TutorialVideo {
  addedBy: string;
  addedAt: number;
}

export function getCustomTutorials(): CustomTutorial[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

function save(items: CustomTutorial[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

// Accepts a YouTube URL or raw video id and returns the 11-char id.
export function extractYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /(?:youtube\.com\/watch\?[^#]*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = s.match(p);
    if (m) return m[1];
  }
  return null;
}

export function addCustomTutorial(t: Omit<CustomTutorial, "id" | "addedAt">): CustomTutorial {
  const entry: CustomTutorial = { ...t, id: `ct_${Date.now()}`, addedAt: Date.now() };
  const all = getCustomTutorials();
  all.unshift(entry);
  save(all);
  return entry;
}

export function deleteCustomTutorial(id: string) {
  save(getCustomTutorials().filter((t) => t.id !== id));
}
