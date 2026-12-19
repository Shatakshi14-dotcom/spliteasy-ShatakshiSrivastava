
import { useEffect, useState } from "react";
import { getCurrentUser } from "./api";
import Auth from "./components/Auth";
import GroupsDashboard from "./components/GroupsDashboard";
import GroupExpenses from "./components/GroupExpenses";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [activeGroup, setActiveGroup] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Restore the login session after a page refresh
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("spliteasy-token");

      if (!token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        setUser(response.data.user);
      } catch  {
        localStorage.removeItem("spliteasy-token");
        localStorage.removeItem("spliteasy-user");
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    restoreSession();
  }, []);

  // Automatically log out if the server rejects the token
  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setActiveGroup(null);
    };

    window.addEventListener("auth-expired", handleAuthExpired);

    return () => {
      window.removeEventListener("auth-expired", handleAuthExpired);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("spliteasy-token");
    localStorage.removeItem("spliteasy-user");
    setActiveGroup(null);
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="app-loading">
        <h2>SplitEasy</h2>
        <p>Checking your session...</p>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={setUser} />;
  }

  if (activeGroup) {
    return (
      <GroupExpenses
        group={activeGroup}
        onBack={() => setActiveGroup(null)}
      />
    );
  }

  return (
    <GroupsDashboard
      user={user}
      onOpenGroup={setActiveGroup}
      onLogout={handleLogout}
    />
  );
}

export default App;
