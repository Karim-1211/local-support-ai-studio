import React from "react";
import ReactDOM from "react-dom/client";
import AppGate from "./components/AppGate";
import { AuthProvider } from "./auth/AuthContext";
import "./styles/global.css";
import "./styles/production-ui.css";

import "./styles/phase9-auth-admin.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider><AppGate /></AuthProvider>
);




