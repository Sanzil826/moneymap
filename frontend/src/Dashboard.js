import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "./Styles/Utility.css";
import "./Styles/Dashstyle.css";

function Dashboard() {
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
    <div className="dashboard-root">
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
            <li className="current">
              <a className="current" href="/dashboard">
                <i className="fa-solid fa-house current"></i> Home
              </a>
            </li>
            <li>
              <a href="/budget">
                <i className="fa-regular fa-money-bill-1"></i> Budget
              </a>
            </li>
            <li>
              <a href="/expense">
                <i className="fa-solid fa-credit-card"></i> Expense
              </a>
            </li>
            <li>
              <a href="/category">
                <i className="fa-solid fa-list"></i> Category
              </a>
            </li>
          </ul>
        </nav>

        <div className="login-logo">
          <span className="login-logo-text">
            <span className="money">Money</span>{" "}
            <span className="map">Map</span>
          </span>
        </div>
      </div>

      <div className="main-content">
        <div className="export-section">
          <button className="btn btn-primary">
            <i className="fa-solid fa-file-export"></i>
            <span>Export PDF</span>
          </button>
        </div>
        <div className="remaining-budget">
          <h3>Remaining Budget</h3>
        </div>
        <div className="recent-transactions">
          <h3>Recent Transactions</h3>
        </div>
        <div className="monthly-report">
          <h3>Monthly report</h3>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
