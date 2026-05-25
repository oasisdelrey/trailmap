import { Roadmap } from "./types";

const STORAGE_KEY = "trailmap-roadmaps";

export function loadRoadmaps(): Roadmap[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data) as Roadmap[];
  } catch {
    return [];
  }
}

export function saveRoadmaps(roadmaps: Roadmap[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(roadmaps));
  } catch (e) {
    console.error("Failed to save roadmaps:", e);
  }
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
