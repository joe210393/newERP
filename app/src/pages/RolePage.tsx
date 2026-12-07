import { useNavigate, useSearchParams } from "react-router-dom";
import { safeInternalPath } from "../format";
import { useApp } from "../store";
import { ROLE_LABEL } from "../types";
import type { Role } from "../types";
import { useEffect } from "react";

const TOP: Role[] = ["管理員", "IT人員"];
const REST: Role[] = ["研究員", "實驗員", "生產管理人員", "PM"];

export function RolePage() {
  const { setRole } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    document.title = "選擇角色｜連橫作業台";
  }, []);

  function choose(role: Role) {
    setRole(role);
    navigate(safeInternalPath(params.get("next")));
  }

  return (
    <main className="gate">
      <section className="gate-card">
        <p className="brand">連橫作業台</p>
        <h1>選擇角色</h1>
        <p className="sub">第一版以角色進入，沒有帳號密碼。</p>
        <div className="role-col gate-roles">
          <div className="role-pair">
            {TOP.map((role) => (
              <button key={role} type="button" className="role-btn" onClick={() => choose(role)}>
                {ROLE_LABEL[role]}
              </button>
            ))}
          </div>
          {REST.map((role) => (
            <button key={role} type="button" className="role-btn" onClick={() => choose(role)}>
              {ROLE_LABEL[role]}
            </button>
          ))}
        </div>
        <p className="hint">六個角色都能進入。選好之後可在上方隨時切換。</p>
      </section>
    </main>
  );
}
