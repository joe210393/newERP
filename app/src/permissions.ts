import type { Role } from "./types";

export function canWriteErp(role: Role): boolean {
  return role === "管理員" || role === "生產管理人員";
}

export function canWriteLab(role: Role): boolean {
  return role === "管理員" || role === "研究員" || role === "實驗員";
}

export function accessLabel(moduleId: string, role: Role): "可作業" | "可檢視" | "規劃中" {
  if (moduleId === "erp") return canWriteErp(role) ? "可作業" : "可檢視";
  if (moduleId === "lab") return canWriteLab(role) ? "可作業" : "可檢視";
  return "規劃中";
}
