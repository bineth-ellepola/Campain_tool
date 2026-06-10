import React, { useState } from "react";
import axios from "axios";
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
      const oauthPayload = {
        username: credentials.username,
        password: credentials.password,
        client_id: "community-app",
        grant_type: "password",
        isPasswordEncrypted: "false",
      };

      const response = await axios.post(
        apiUrl,
        oauthPayload
      );

      let token = null;

      if (response.data?.access_token) {
        token = response.data.access_token;
      } else if (response.data?.token) {
        token = response.data.token;
      } else if (typeof response.data === "string") {
        token = response.data;
      }

      if (token) {
        sessionStorage.setItem(
          "authToken",
          token
        );

        sessionStorage.setItem(
          "userCredentials",
          JSON.stringify({
            username: credentials.username,
          })
        );

        onLoginSuccess(token);
      } else {
        setError(
          "Invalid response from login server"
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.error_description ||
          err.response?.data?.message ||
          err.message ||
          "Login failed"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>CAMPAIGN_REPORT</h1>

        <form
          onSubmit={handleSubmit}
          className="login-form"
        >
          <div className="form-group">
            <label>Username:</label>

            <input
              type="text"
              name="username"
              value={credentials.username}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label>Password:</label>

            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleInputChange}
              required
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={isLoading}
          >
            {isLoading
              ? "Logging in..."
              : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;