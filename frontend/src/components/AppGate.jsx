import { LogOut, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import App from "../App";
import { useAuth } from "../auth/AuthContext";
import AdminDashboard from "./AdminDashboard";
import AuthPage from "./AuthPage";

function findLegacyAccountElement(sidebar) {
  if (!sidebar) return null;

  const candidates = Array.from(
    sidebar.querySelectorAll("button, a, div, section")
  );

  return (
    candidates.find((element) => {
      const text = (element.textContent || "").trim().toLowerCase();

      return (
        text.includes("local account") &&
        !element.classList.contains("phase9-account-card") &&
        !element.closest(".phase9-account-host")
      );
    }) || null
  );
}

export default function AppGate() {
  const { user, loading, logout } = useAuth();
  const [adminOpen, setAdminOpen] = useState(false);
  const [accountHost, setAccountHost] = useState(null);

  useEffect(() => {
    if (!user) {
      setAccountHost(null);
      return undefined;
    }

    let observer;

    const mountAccountHost = () => {
      const sidebar = document.querySelector(".sidebar");

      if (!sidebar) return false;

      let host = sidebar.querySelector(".phase9-account-host");

      if (!host) {
        host = document.createElement("div");
        host.className = "phase9-account-host";
        sidebar.appendChild(host);
      }

      const legacyAccount = findLegacyAccountElement(sidebar);

      if (legacyAccount) {
        legacyAccount.setAttribute("data-phase9-legacy-account", "true");
        legacyAccount.style.display = "none";
      }

      setAccountHost(host);
      return true;
    };

    if (!mountAccountHost()) {
      observer = new MutationObserver(() => {
        if (mountAccountHost() && observer) {
          observer.disconnect();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      if (observer) observer.disconnect();

      const host = document.querySelector(".phase9-account-host");
      if (host) host.remove();

      document
        .querySelectorAll('[data-phase9-legacy-account="true"]')
        .forEach((element) => {
          element.style.removeProperty("display");
          element.removeAttribute("data-phase9-legacy-account");
        });
    };
  }, [user]);

  const initials = useMemo(() => {
    const name = user?.full_name?.trim() || "User";

    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }, [user]);

  if (loading) {
    return <div className="auth-loading">Loading secure workspace...</div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  const accountCard = (
    <div className="phase9-account-card">
      <div className="phase9-account-card__avatar" aria-hidden="true">
        {initials}
      </div>

      <div className="phase9-account-card__identity">
        <strong title={user.full_name}>{user.full_name}</strong>
        <span>
          {user.role === "admin" ? "Administrator" : "User account"}
        </span>
      </div>

      <div className="phase9-account-card__actions">
        {user.role === "admin" && (
          <button
            type="button"
            title="Open admin dashboard"
            aria-label="Open admin dashboard"
            onClick={() => setAdminOpen(true)}
          >
            <ShieldCheck />
          </button>
        )}

        <button
          type="button"
          title="Sign out"
          aria-label="Sign out"
          onClick={logout}
        >
          <LogOut />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <App />

      {accountHost && createPortal(accountCard, accountHost)}

      {adminOpen && (
        <AdminDashboard onClose={() => setAdminOpen(false)} />
      )}
    </>
  );
}
