import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"   // Tailwind CSS yahan inject hoti hai
import App from "./App.jsx"

// ─────────────────────────────────────────
// ENTRY POINT
// HTML ke #root div mein React app mount hoti hai
// StrictMode development mein extra warnings deta hai
// ─────────────────────────────────────────
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
)
