import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Styles/Style.css";
import "./Styles/Utility.css";
import Validation from "./LoginValidation";

function Login() {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const inputHandle = (e) => {
    setValues((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };
  const submitHandle = async (e) => {
    e.preventDefault();
    const errors = Validation(values);
    setErrors(errors);
    console.log("Form values:", values); // Debug log

    if (Object.keys(errors).length === 0) {
      try {
        console.log("Attempting to login..."); // Debug log
        const response = await fetch("http://localhost:8081/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        });

        console.log("Response status:", response.status); // Debug log
        const data = await response.json();
        console.log("Response data:", data); // Debug log
        console.log("Token in response:", data.token); // Debug log

        if (response.ok) {
          console.log("Login successful, redirecting..."); // Debug log
          if (data.token) {
            // Store JWT token instead of user data
            localStorage.setItem("token", data.token);
            console.log(
              "Token stored in localStorage:",
              localStorage.getItem("token")
            ); // Debug log
            // Redirect to dashboard using React Router
            navigate("/dashboard");
          } else {
            console.error("No token received in response!");
            alert("Login failed: No token received");
          }
        } else {
          console.log("Login failed:", data.error); // Debug log
          alert(data.error || "Login failed");
        }
      } catch (error) {
        console.error("Login error details:", error); // More detailed error
        alert("Something went wrong. Please check the console for details.");
      }
    } else {
      console.log("Validation errors:", errors); // Debug log
    }
  };
  return (
    <div className="login-signup-root">
      <div className="login-box">
        <form method="post" id="loginForm" onSubmit={submitHandle}>
          <div className="login-logo">
            <span className="login-logo-text">
              <span className="money">Money</span>{" "}
              <span className="map">Map</span>
            </span>
          </div>

          <input
            type="email"
            name="email"
            id="email"
            placeholder="Email"
            onChange={inputHandle}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}

          <input
            type="password"
            name="password"
            id="password"
            placeholder="Password"
            onChange={inputHandle}
          />
          {errors.password && (
            <span className="error-text">{errors.password}</span>
          )}

          <button className="btn btn-primary" type="submit">
            <span>Login</span>
          </button>
          <div className="sign-up-link">
            <p>
              Don't have an account?
              <Link to="/signup">
                <span className="secondary-color"> Sign up</span>
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
export default Login;
