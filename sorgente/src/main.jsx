// Punto di partenza: monta l'app nella pagina.
import { createRoot } from "react-dom/client";
import App from "./App";
import AppCollegate from "./components/AppCollegate";
import InstallaApp from "./components/InstallaApp";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <InstallaApp />
    <AppCollegate />
  </>,
);
