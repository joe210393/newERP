import { freshPersisted } from "./seed";
import { isRole, type Persisted, type State } from "./types";

export const STORAGE_KEY = "lianheng-ops-v1";

export function toState(data: Persisted): State {
  return {
    products: data.products,
    balances: data.balances,
    movements: data.movements,
    orders: data.orders,
    samples: data.samples,
    sampleLogs: data.sampleLogs,
  };
}

function isStateShape(value: Partial<Persisted> | null): value is Persisted {
  if (!value) return false;
  return (
    Array.isArray(value.products) &&
    Array.isArray(value.balances) &&
    Array.isArray(value.movements) &&
    Array.isArray(value.orders) &&
    Array.isArray(value.samples) &&
    Array.isArray(value.sampleLogs)
  );
}

export function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const created = freshPersisted(null);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(created));
      return created;
    }
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    const role = isRole(parsed.role) ? parsed.role : null;
    if (!isStateShape(parsed)) {
      const created = freshPersisted(role);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(created));
      return created;
    }
    return { ...toState(parsed), role };
  } catch {
    return freshPersisted(null);
  }
}

export function savePersisted(data: Persisted): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
