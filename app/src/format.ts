import { round4 } from "./calc";

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = round4(value);
  return String(rounded);
}

export function formatMovementQty(type: string, qty: number): string {
  const text = formatNumber(qty);
  if (type === "調整" && qty > 0) return `+${text}`;
  return text;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("zh-Hant-TW", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function todayYmd(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

let sequence = 0;

export function uid(prefix: string): string {
  sequence += 1;
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${Date.now().toString(36)}-${sequence.toString(36)}-${rand}`;
}

export function blank(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return String(value);
}

export function safeInternalPath(raw: string | null): string {
  if (!raw) return "/map";
  let path = raw.trim();
  try {
    path = decodeURIComponent(path);
  } catch {
    return "/map";
  }
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("://") || path === "/") {
    return "/map";
  }
  return path;
}

export function recentMovements<T extends { at: string }>(rows: T[], limit = 7): T[] {
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const delta = Date.parse(b.row.at) - Date.parse(a.row.at);
      if (delta !== 0) return delta;
      return b.index - a.index;
    })
    .slice(0, limit)
    .map((item) => item.row);
}
