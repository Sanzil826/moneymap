import React, { useState, useEffect } from "react";
import { useNavigate, NavLink } from "react-router-dom";

import "../Styles/Utility.css";
import "../Styles/HomeStyle.css";

function SideNavBar() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    // Get token from localStorage
    const token = localStorage.getItem("token");

    console.log("Token from localStorage:", token); // Debug log
    console.log("Token type:", typeof token); // Debug log
    console.log("Token length:", token ? token.length : 0); // Debug log

    if (token && token !== "null" && token !== "undefined") {
      console.log("Valid token found, making API call..."); // Debug log
      // Call /me endpoint to get current user data
      fetch("http://localhost:8081/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((res) => {
          console.log("API response status:", res.status); // Debug log
          return res.json();
        })
        .then((data) => {
          console.log("User data from token:", data); // Debug log
          if (data && data.firstName) {
            setUserName(data.firstName);
          } else if (data.error) {
            console.error("API error:", data.error);
            localStorage.removeItem("token");
            navigate("/");
          }
        })
        .catch((error) => {
          console.error("Error fetching user:", error);
          // Token might be invalid, redirect to login
          localStorage.removeItem("token");
          navigate("/");
        });
    } else {
      console.log("No valid token found, redirecting to login..."); // Debug log
      // No token, redirect to login
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="sidebar">
      <div className="profile-section">
        <div className="profile-pic">
          {}
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: "100%",
              fontSize: "2.5em",
              fontWeight: "bold",
              color: "#fff",
            }}
          >
            {userName.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="profile-name">{userName}</div>
      </div>

      <nav className="navbar">
        <ul>
          <li>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => (isActive ? "current" : "")}
              end
            >
              <i className="fa-solid fa-house"></i> Home
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/dashboard/budget"
              className={({ isActive }) => (isActive ? "current" : "")}
            >
              <i className="fa-regular fa-money-bill-1"></i> Budget
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/dashboard/expense"
              className={({ isActive }) => (isActive ? "current" : "")}
            >
              <i className="fa-solid fa-credit-card"></i> Expense
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/dashboard/category"
              className={({ isActive }) => (isActive ? "current" : "")}
            >
              <i className="fa-solid fa-list"></i> Category
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="login-logo">
        <span className="login-logo-text">
          <span className="money">Money</span> <span className="map">Map</span>
        </span>
      </div>
    </div>
  );
}

export default SideNavBar;
