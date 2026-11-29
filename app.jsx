import { useCallback, useEffect, useState } from "react";
import { auth, getToken, setToken, setInstancePortHandler, setUnauthorizedHandler } from "./api.js";
import { ToastProvider } from "./components/Toast.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Vehicles from "./pages/Vehicles.jsx";
import Trips from "./pages/Trips.jsx";
import Maintenance from "./pages/Maintenance.jsx";

const PAGES = [
  { key: "dashboard", label: "Dashboard", Component: Dashboard },
  { key: "vehicles", label: "Vehicles", Component: Vehicles },
  { key: "trips", label: "Trips", Component: Trips },
  { key: "maintenance", label: "Maintenance", Component: Maintenance }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(getToken()));
  const [page, setPage] = useState("dashboard");
  const [port, setPort] = useState(null);
  const [notice, setNotice] = useState("");

  const logout = useCallback((message) => {
    setToken(null);
    setUser(null);
    setPort(null);
    setPage("dashboard");
    setNotice(message || "");
  }, []);

  useEffect(() => {
    setInstancePortHandler(setPort);
    setUnauthorizedHandler(() => logout("Your session expired - please log in again."));
  }, [logout]);

  // Restore an existing session after a page reload.
  useEffect(() => {
    if (!getToken()) return;
    auth.me()
      .then(setUser)
      .catch(() => logout())
      .finally(() => setChecking(false));
  }, [logout]);

  const onLoggedIn = async (accessToken) => {
    setToken(accessToken);
    setUser(await auth.me());
    setNotice("");
  };

  if (checking) return <div className="center muted">Loading...</div>;

  return (
    <ToastProvider>
      {!user ? (
        <Login onLoggedIn={onLoggedIn} notice={notice} />
      ) : (
        <>
          <header>
            <div className="brand">Fleet Management</div>
            <nav>
              {PAGES.map((p) => (
                <button key={p.key} className={page === p.key ? "active" : ""} onClick={() => setPage(p.key)}>
                  {p.label}
                </button>
              ))}
            </nav>
            <div className="right">
              <span className="pill port" title="Vehicle-service instance that answered the last request">
                served by: {port || "-"}
              </span>
              <span className="pill">{user.username} · {user.role}</span>
              <button className="btn sm" onClick={() => logout()}>Logout</button>
            </div>
          </header>
          <main>
            {PAGES.filter((p) => p.key === page).map(({ key, Component }) => (
              <Component key={key} user={user} />
            ))}
          </main>
        </>
      )}
    </ToastProvider>
  );
}
