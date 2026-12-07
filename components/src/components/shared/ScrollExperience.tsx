import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollExperience() {
  const layer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !layer.current) return;
    const ctx = gsap.context(() => {
      gsap.to(".hero-photo", { scale: 1.14, yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".hero-copy", { yPercent: -28, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "25% top", end: "bottom top", scrub: true } });
      gsap.to(".floating-glass", { y: "42vh", scale: 0.67, rotation: -5, ease: "none", scrollTrigger: { trigger: ".hero", start: "35% top", end: "bottom top", scrub: true } });
      gsap.from(".menu-reveal", { y: 36, opacity: 0, stagger: 0.07, scrollTrigger: { trigger: "#menu", start: "top 76%" } });
      gsap.from(".new-drink-copy", { x: -36, opacity: 0, scrollTrigger: { trigger: ".new-drink", start: "top 72%" } });
      gsap.from(".new-drink-image", { x: 44, y: 26, opacity: 0, scrollTrigger: { trigger: ".new-drink", start: "top 72%" } });
    }, layer);
    return () => ctx.revert();
  }, []);
  return <div ref={layer} aria-hidden="true" className="experience-layer" />;
}
