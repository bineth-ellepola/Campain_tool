import { useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("authToken") || null
  );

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