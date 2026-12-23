import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Donate from "./Donate";
import "./smoothScroll";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><Donate /></StrictMode>,
);
