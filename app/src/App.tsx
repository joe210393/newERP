import { Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import { Outlet, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { safeInternalPath } from "./format";
import { RolePage } from "./pages/RolePage";
import { MapPage } from "./pages/MapPage";
import { ErpOverview } from "./pages/ErpOverview";
import { ProductsPage } from "./pages/ProductsPage";
import { InventoryPage } from "./pages/InventoryPage";
import { ProductionPage } from "./pages/ProductionPage";
import { LabOverview } from "./pages/LabOverview";
import { SamplesPage } from "./pages/SamplesPage";
import { PlannedPage } from "./pages/PlannedPage";
import { PageHeader } from "./components/ui";
import { Link } from "react-router-dom";
import { useApp } from "./store";

function Home() {
  const { role } = useApp();
  const [params] = useSearchParams();
  if (role) return <Navigate to={safeInternalPath(params.get("next"))} replace />;
  return <RolePage />;
}

function RequireRole() {
  const { role } = useApp();
  const location = useLocation();
  if (!role) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/?next=${next}`} replace />;
  }
  return <Outlet />;
}

function MissingPage() {
  return (
    <>
      <PageHeader title="找不到這個頁面" />
      <p>
        <Link to="/map">返回系統地圖</Link>
      </p>
    </>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<RequireRole />}>
        <Route element={<Layout />}>
          <Route path="/map" element={<MapPage />} />
          <Route path="/erp" element={<ErpOverview />} />
          <Route path="/erp/products" element={<ProductsPage />} />
          <Route path="/erp/inventory" element={<InventoryPage />} />
          <Route path="/erp/production" element={<ProductionPage />} />
          <Route path="/lab" element={<LabOverview />} />
          <Route path="/lab/samples" element={<SamplesPage />} />
          <Route path="/m/:moduleId" element={<PlannedPage />} />
          <Route path="*" element={<MissingPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
