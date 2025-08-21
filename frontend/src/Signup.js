import React, { useState } from "react";
import { Link } from "react-router-dom";
import Validation from "./SignupValidation.js";

function Signup() {
  const [values, setValues] = useState({
    f_name: "",
    l_name: "",
    email: "",
    password: "",
    confirm_password: "",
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

    if (Object.keys(errors).length === 0) {
      try {
        const response = await fetch("http://localhost:8081/signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        });

        const data = await response.json();

        if (response.ok) {
          alert("Signup successful!");
          // Redirect to login page
          window.location.href = "/";
        } else {
          alert(data.error || "Signup failed");
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Something went wrong. Please try again.");
      }
    }
  };
  return (
    <div className="login-signup-root">
      <div className="login-box">
        <div className="login-logo">
          <span className="login-logo-text">
            <span className="money">Money</span>{" "}
            <span className="map">Map</span>
          </span>
        </div>
        <form action="" method="post" onSubmit={submitHandle}>
          <input
            type="text"
            placeholder="First Name"
            name="f_name"
            id="f_name"
            // required
            onChange={inputHandle}
          />
          {errors.f_name && <span className="error-text">{errors.f_name}</span>}
          <input
            type="text"
            placeholder="Last Name"
            name="l_name"
            id="l_name"
            // required
            onChange={inputHandle}
          />
          {errors.l_name && <span className="error-text">{errors.l_name}</span>}
          <input
            type="email"
            placeholder="Email"
            name="email"
            id="email"
            // required
            onChange={inputHandle}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
          <input
            type="password"
            placeholder="Password"
            name="password"
            id="password"
            // minlength="8"
            // required
            onChange={inputHandle}
          />
          {errors.password && (
            <span className="error-text">{errors.password}</span>
          )}
          <input
            type="password"
            placeholder="Confirm Password"
            name="confirm_password"
            id="confirm_password"
            // minlength="8"
            // required
            onChange={inputHandle}
          />
          {errors.confirm_password && (
            <span className="error-text">{errors.confirm_password}</span>
          )}
          <button className="btn btn-primary" type="submit">
            Sign Up
          </button>
        </form>
        <div className="sign-up-link">
          <p>
            Already have an account?
            <Link to="/">
              <span className="secondary-color"> Login </span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
