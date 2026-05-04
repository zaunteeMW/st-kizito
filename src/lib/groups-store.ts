import type { Discussion } from "@/lib/data";

const KEY = "stkizito_custom_groups";
const FORMS_KEY = "stkizito_group_forms";

export interface CustomGroup extends Discussion {
  form: string; // "Form 1".."Form 4" or "All Forms"
  createdBy: string;
  createdAt: string;
}

export function getCustomGroups(): CustomGroup[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

export function getGroupFormsMap(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(FORMS_KEY) || "{}"); } catch { return {}; }
}

export function setGroupFormForBuiltIn(id: string, form: string) {
  const m = getGroupFormsMap();
  m[id] = form;
  localStorage.setItem(FORMS_KEY, JSON.stringify(m));
}

export function addCustomGroup(g: Omit<CustomGroup, "createdAt" | "members" | "posts" | "color"> & { color?: string }): CustomGroup {
  const groups = getCustomGroups();
  const item: CustomGroup = {
    members: 1,
    posts: 0,
    color: g.color || "bg-primary",
    createdAt: new Date().toISOString(),
    ...g,
  };
  groups.push(item);
  localStorage.setItem(KEY, JSON.stringify(groups));
  return item;
}

export function isDuplicateGroup(name: string, form: string, existing: { name: string; form: string }[]): boolean {
  const n = name.trim().toLowerCase();
  return existing.some(g => g.name.trim().toLowerCase() === n && g.form === form);
}
