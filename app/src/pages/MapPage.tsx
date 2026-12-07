import { Link } from "react-router-dom";
import { MAP_CELLS, modulePath } from "../modules";
import { accessLabel } from "../permissions";
import { useApp } from "../store";
import { ROLE_LABEL } from "../types";
import type { Role } from "../types";
import { PageHeader } from "../components/ui";

const TOP: Role[] = ["管理員", "IT人員"];
const REST: Role[] = ["研究員", "實驗員", "生產管理人員", "PM"];

export function MapPage() {
  const { role, setRole } = useApp();
  if (!role) return null;

  return (
    <>
      <PageHeader title="系統地圖" note="左側點角色即切換。右側八欄五列照盤點位置，空格留白。綠底是第一版。" />
      <div className="map-layout">
        <div className="role-col" aria-label="角色">
          <div className="role-pair">
            {TOP.map((item) => (
              <RoleButton key={item} role={item} current={role} onPick={setRole} />
            ))}
          </div>
          {REST.map((item) => (
            <RoleButton key={item} role={item} current={role} onPick={setRole} />
          ))}
        </div>
        <div className="board-scroll">
          <div className="board" aria-label="系統格子">
            {MAP_CELLS.map((cell) => {
              if (!cell.module) {
                return <div key={`${cell.row}-${cell.col}`} className="cell-empty" aria-hidden="true" />;
              }
              const mod = cell.module;
              const access = accessLabel(mod.id, role);
              return (
                <Link
                  key={mod.id}
                  to={modulePath(mod)}
                  className={mod.live ? "cell live" : "cell"}
                >
                  <span className="name">{mod.name}</span>
                  <span className="tags">
                    {mod.live ? (
                      <>
                        <span className="tag">第一版</span>
                        <span className={access === "可作業" ? "tag solid" : "tag"}>{access}</span>
                      </>
                    ) : (
                      <span className="tag">規劃中</span>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function RoleButton({
  role,
  current,
  onPick,
}: {
  role: Role;
  current: Role;
  onPick: (role: Role) => void;
}) {
  const on = role === current;
  return (
    <button
      type="button"
      className={on ? "role-btn current" : "role-btn"}
      aria-pressed={on}
      onClick={() => onPick(role)}
    >
      {ROLE_LABEL[role]}
    </button>
  );
}
