import { Link, Navigate, useParams } from "react-router-dom";
import { PageHeader } from "../components/ui";
import { moduleById } from "../modules";

export function PlannedPage() {
  const { moduleId } = useParams();
  if (moduleId === "erp") return <Navigate to="/erp" replace />;
  if (moduleId === "lab") return <Navigate to="/lab" replace />;
  const mod = moduleId ? moduleById(moduleId) : undefined;

  if (!mod || mod.live) {
    return (
      <>
        <PageHeader title="找不到這個系統" />
        <p>找不到這個系統。</p>
        <p>
          <Link to="/map">返回系統地圖</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <PageHeader title={mod.name} />
      <p className="lead">第一版尚未開放作業。</p>
      <section className="panel">
        <dl className="detail-grid">
          <dt>系統名稱</dt>
          <dd>{mod.name}</dd>
          <dt>預定版本</dt>
          <dd>{mod.version}</dd>
          <dt>誰用</dt>
          <dd>{mod.users}</dd>
          <dt>目的</dt>
          <dd>{mod.purpose}</dd>
          <dt>預定工作</dt>
          <dd>{mod.work}</dd>
          {mod.excludes ? (
            <>
              <dt>不包含</dt>
              <dd>{mod.excludes}</dd>
            </>
          ) : null}
          {mod.later ? (
            <>
              <dt>後續要通的資料</dt>
              <dd>{mod.later}</dd>
            </>
          ) : null}
        </dl>
      </section>
      <p>
        <Link to="/map">返回系統地圖</Link>
      </p>
    </>
  );
}
