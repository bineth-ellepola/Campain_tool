import { useState, useEffect } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("authToken") || null
  );

  useEffect(() => {
    const handleTokenExpired = () => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("userCredentials");
      setToken(null);
    };

    window.addEventListener("logout", handleTokenExpired);

    return () => {
      window.removeEventListener("logout", handleTokenExpired);
    };
  }, []);

  const handleLoginSuccess = (newToken) => {
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userCredentials");
    setToken(null);
  };

  return token ? (
    <Dashboard onLogout={handleLogout} />
  ) : (
    <Login
      apiUrl="https://sejaya.finflux.io/fineract-provider/api/oauth/token"
      onLoginSuccess={handleLoginSuccess}
    />
  );
}

export default App;