/*
 * Motion layer — every animated behaviour of the public site lives here, so
 * sections stay declarative and all effects share one easing, honour
 * prefers-reduced-motion, and stay readable without JavaScript.
 */
export { EASE } from "./easing";
export { SplitText } from "./split-text";
export { ScrollHighlight } from "./scroll-highlight";
export { Parallax } from "./parallax";
export { Magnetic } from "./magnetic";
export { Marquee } from "./marquee";
export { ScrollProgress } from "./scroll-progress";
export { CursorFollower } from "./cursor";
export { Tilt } from "./tilt";
export { Silk } from "./silk";
export { PageTransition } from "./page-transition";
export { Reveal, RevealImage } from "@/components/ui/reveal";
