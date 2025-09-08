import SideNavBar from "./SideNavBar";
import { Outlet, useLocation } from "react-router-dom";

function AppLayout() {
  const location = useLocation();
  //Previously used ifelse within return but ifelse not supported within jsx.
  let mainContentClass = "main-content";
  if (location.pathname === "/home/budget") {
    mainContentClass = "main-content-budget";
  } else if (location.pathname === "/home/expense") {
    mainContentClass = "main-content-expense";
  } else if (location.pathname === "/home/category") {
    mainContentClass = "main-content-category";
  }

  return (
    //Dashboard root used which helps to adjust Navbar and main content using flexbox
    //if not used then corresponding styling won't work
    <div className="dashboard-root">
      <SideNavBar />
      <div className={mainContentClass}>
        <Outlet />
      </div>
    </div>
  );
}
export default AppLayout;
