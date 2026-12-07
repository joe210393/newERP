import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { ROLE_LABEL, ROLES, isRole } from "../types";
import { useApp } from "../store";

export function Layout() {
  const { role, setRole, resetState } = useApp();
  const location = useLocation();
  const [notice, setNotice] = useState<string | null>(null);
  const path = location.pathname;
  const mapOn = path === "/map" || path.startsWith("/m/");

  useEffect(() => {
    setNotice(null);
  }, [path]);

  if (!role) return null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/map" className="brand">
          連橫作業台
        </NavLink>
        <span className="role-now">
          目前角色：<strong>{ROLE_LABEL[role]}</strong>
        </span>
        <label className="inline">
          切換角色
          <select
            value={role}
            onChange={(event) => {
              if (isRole(event.target.value)) setRole(event.target.value);
            }}
          >
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {ROLE_LABEL[item]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="btn"
          onClick={() => {
            resetState();
            setNotice("已還原示例資料");
          }}
        >
          還原示例資料
        </button>
        {notice ? <span className="msg ok">{notice}</span> : null}
      </header>
      <div className="app-body">
        <nav className="sidenav" aria-label="主要導覽">
          <NavLink to="/map" className={mapOn ? "on" : undefined}>
            系統地圖
          </NavLink>
          <NavLink to="/erp" className={({ isActive }) => (isActive ? "on" : undefined)}>
            ERP 系統
          </NavLink>
          <NavLink to="/lab" className={({ isActive }) => (isActive ? "on" : undefined)}>
            實驗存管理
          </NavLink>
        </nav>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
