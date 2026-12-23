import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Changelog from "./Changelog";
import "./smoothScroll";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><Changelog /></StrictMode>,
);
