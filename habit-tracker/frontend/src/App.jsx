import { useState, useEffect } from "react";
import { getToken, setToken } from "./api";
import AuthScreen from "./components/AuthScreen";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkedToken, setCheckedToken] = useState(false);

  useEffect(() => {
    // We don't store the decoded user, so on refresh with an existing token
    // we just treat them as logged in; Dashboard's API calls will fail
    // and bounce back to login if the token turns out to be invalid/expired.
    const token = getToken();
    if (token) setUser({ email: "" });
    setCheckedToken(true);
  }, []);

  if (!checkedToken) return null;

  if (!user) {
    return (
      <AuthScreen
        onAuthed={(u) => setUser(u)}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => {
        setToken(null);
        setUser(null);
      }}
      onAuthError={() => {
        setToken(null);
        setUser(null);
      }}
    />
  );
}
