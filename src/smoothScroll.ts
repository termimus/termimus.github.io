import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Touch devices keep their native scrolling; Lenis only smooths the wheel and in-page links.
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
}
