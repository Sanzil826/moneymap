import SideNavBar from "./SideNavBar";
import { Outlet, useLocation } from "react-router-dom";

function AppLayout() {
  const location = useLocation();
  const isBudget = location.pathname.includes("/dashboard/budget");

  return (
    <div className="dashboard-root">
      <SideNavBar />
      {isBudget ? (
        <div className="main-content-budget">
          <Outlet />
        </div>
      ) : (
        <div className="main-content">
          <Outlet />
        </div>
      )}
    </div>
  );
}

export default AppLayout;
