import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  actOnSample,
  addOrder,
  addSample,
  adjustStock,
  cancelOrder,
  completeOrder,
  issueStock,
  receiveStock,
  saveProduct,
  startOrder,
  updateTests,
  type ProductInput,
  type Result,
  type SampleInput,
  type SampleTransition,
  type StockInput,
  type TestInput,
} from "./ops";
import { canWriteErp, canWriteLab } from "./permissions";
import { freshPersisted } from "./seed";
import { loadPersisted, savePersisted, toState } from "./storage";
import type { Persisted, Role, State } from "./types";

type Store = {
  role: Role | null;
  state: State;
  setRole: (role: Role) => void;
  resetState: () => void;
  saveProduct: (input: ProductInput, originalSku?: string) => string | null;
  receiveStock: (input: StockInput) => string | null;
  issueStock: (input: StockInput) => string | null;
  adjustStock: (input: StockInput) => string | null;
  addOrder: (sku: string, plannedQty: string) => string | null;
  startOrder: (code: string) => string | null;
  cancelOrder: (code: string) => string | null;
  completeOrder: (code: string, qty: string) => string | null;
  addSample: (input: SampleInput) => string | null;
  updateTests: (code: string, input: TestInput) => string | null;
  actOnSample: (code: string, action: SampleTransition, person: string, note: string) => string | null;
};

const StoreContext = createContext<Store | null>(null);

export function AppStore({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<Persisted>(loadPersisted);
  const ref = useRef(persisted);
  ref.current = persisted;

  useEffect(() => {
    try {
      savePersisted(persisted);
    } catch {
      // 這次工作階段仍可操作；下次開啟會再試著寫入。
    }
  }, [persisted]);

  function apply(next: Persisted) {
    ref.current = next;
    setPersisted(next);
    try {
      savePersisted(next);
    } catch {
      // 瀏覽器擋住儲存時，稍後的 effect 會再試一次。
    }
  }

  function run(kind: "erp" | "lab", fn: (state: State, role: Role) => Result): string | null {
    const current = ref.current;
    if (!current.role) return "請先選擇角色";
    const allowed = kind === "erp" ? canWriteErp(current.role) : canWriteLab(current.role);
    if (!allowed) return "沒有修改權限";
    const result = fn(toState(current), current.role);
    if (!result.ok) return result.error;
    apply({ role: current.role, ...result.state });
    return null;
  }

  const value: Store = {
    role: persisted.role,
    state: toState(persisted),
    setRole(role) {
      apply({ ...ref.current, role });
    },
    resetState() {
      apply(freshPersisted(ref.current.role));
    },
    saveProduct(input, originalSku) {
      return run("erp", (state) => saveProduct(state, input, originalSku));
    },
    receiveStock(input) {
      return run("erp", (state) => receiveStock(state, input));
    },
    issueStock(input) {
      return run("erp", (state) => issueStock(state, input));
    },
    adjustStock(input) {
      return run("erp", (state) => adjustStock(state, input));
    },
    addOrder(sku, plannedQty) {
      return run("erp", (state) => addOrder(state, sku, plannedQty));
    },
    startOrder(code) {
      return run("erp", (state) => startOrder(state, code));
    },
    cancelOrder(code) {
      return run("erp", (state) => cancelOrder(state, code));
    },
    completeOrder(code, qty) {
      return run("erp", (state) => completeOrder(state, code, qty));
    },
    addSample(input) {
      return run("lab", (state, role) => addSample(state, input, role));
    },
    updateTests(code, input) {
      return run("lab", (state, role) => updateTests(state, code, input, role));
    },
    actOnSample(code, action, person, note) {
      return run("lab", (state, role) => actOnSample(state, code, action, person, note, role));
    },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useApp(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("作業台狀態尚未就緒");
  return store;
}
