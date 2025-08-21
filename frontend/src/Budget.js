import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "./Styles/Utility.css";
import "./Styles/Budgetstyle.css";

function Budget() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    // Get token from localStorage
    const token = localStorage.getItem("token");

    console.log("Token from localStorage:", token);
    console.log("Token type:", typeof token);
    console.log("Token length:", token ? token.length : 0);

    if (token && token !== "null" && token !== "undefined") {
      console.log("Valid token found, making API call...");
      // Call /me endpoint to get current user data
      fetch("http://localhost:8081/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((res) => {
          console.log("API response status:", res.status);
          return res.json();
        })
        .then((data) => {
          console.log("User data from token:", data);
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
      console.log("No valid token found, redirecting to login...");
      // No token, redirect to login
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="budget-root">
      <div className="sidebar">
        <div className="profile-section">
          <div className="profile-pic">
            {/* Show initial if no image is available */}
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
              <a href="/dashboard">
                <i className="fa-solid fa-house current"></i> Home
              </a>
            </li>
            <li className="current">
              <a className="current" href="/budget">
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

      <div className="main-content-budget">
        <div class="addbudget-section">
          <button
            class="btn btn-primary"
            onclick="window.location.href='budgetadd.html'"
          >
            <i class="fa-solid fa-plus"></i>
            <span>Add Budget</span>
          </button>
        </div>
        <div class="my-budget">
          <h3>My Budget</h3>
        </div>
      </div>
    </div>
  );
}

export default Budget;
