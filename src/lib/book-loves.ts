// Tracks "love" interactions (reads + downloads) per book id in localStorage.
const KEY = "book_loves_v1";

type LovesMap = Record<string, number>;

function read(): LovesMap {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as LovesMap;
  } catch {
    return {};
  }
}

function write(map: LovesMap) {
  localStorage.setItem(KEY, JSON.stringify(map));
}

export function getLoves(): LovesMap {
  return read();
}

export function loveBook(id: string) {
  const map = read();
  map[id] = (map[id] || 0) + 1;
  write(map);
}

export function getLoveCount(id: string): number {
  return read()[id] || 0;
}
