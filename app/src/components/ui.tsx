import { useEffect } from "react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

export function PageHeader({ title, note }: { title: string; note?: string }) {
  useEffect(() => {
    document.title = `${title}｜連橫作業台`;
  }, [title]);
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {note ? <p className="sub">{note}</p> : null}
    </header>
  );
}

export function SectionNav({ items }: { items: { to: string; label: string; end?: boolean }[] }) {
  return (
    <nav className="section-nav" aria-label="頁面分頁">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => (isActive ? "on" : undefined)}
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function ErpNav() {
  return (
    <SectionNav
      items={[
        { to: "/erp", label: "總覽", end: true },
        { to: "/erp/products", label: "品項" },
        { to: "/erp/inventory", label: "庫存與異動" },
        { to: "/erp/production", label: "生產單" },
      ]}
    />
  );
}

export function LabNav() {
  return (
    <SectionNav
      items={[
        { to: "/lab", label: "總覽", end: true },
        { to: "/lab/samples", label: "樣品" },
      ]}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Message({ error, notice }: { error?: string | null; notice?: string | null }) {
  if (error) {
    return (
      <p className="msg error" role="alert">
        {error}
      </p>
    );
  }
  if (notice) {
    return (
      <p className="msg ok" role="status">
        {notice}
      </p>
    );
  }
  return null;
}
