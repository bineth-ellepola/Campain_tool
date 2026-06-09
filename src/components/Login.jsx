import React, { useState } from "react";
import axios from "axios";
import apiClient from "../api/client";
import "../style/Login.css";

const Login = ({ onLoginSuccess, apiUrl }) => {
  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      // Demo mode for testing
      if (credentials.username === "demo" && credentials.password === "demo") {
        const mockToken = btoa(`${credentials.username}:${credentials.password}:${Date.now()}`);
        localStorage.setItem("authToken", mockToken);
        localStorage.setItem(
          "userCredentials",
          JSON.stringify({
            username: credentials.username,
          })
        );
        console.log("Demo login successful");
        onLoginSuccess(mockToken);
        return;
      }

      const oauthPayload = {
        username: credentials.username,
        password: credentials.password,
        client_id: "community-app",
        grant_type: "password",
        isPasswordEncrypted: "false",
      };

      console.log("Sending login request to:", apiUrl);

      // Use axios for login since token doesn't exist yet
      const response = await axios.post(apiUrl, oauthPayload);

      console.log("Login response:", response.data);

      let token = null;

      if (response.data?.access_token) {
        token = response.data.access_token;
      } else if (response.data?.token) {
        token = response.data.token;
      } else if (typeof response.data === "string") {
        token = response.data;
      }

      if (token) {
        // Store the token in localStorage
        localStorage.setItem("authToken", token);

        // Store username
        localStorage.setItem(
          "userCredentials",
          JSON.stringify({
            username: credentials.username,
          })
        );

        console.log("Login successful! Token stored in headers for future requests");
        onLoginSuccess(token);
      } else {
        setError("Invalid response from login server - no token received");
      }
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err.response?.data?.error_description ||
          err.response?.data?.message ||
          err.message ||
          "Login failed. Please check your username and password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>CAMPAIN_REPORT</h1>
        

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={credentials.username}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;