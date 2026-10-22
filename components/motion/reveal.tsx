"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Progressive enhancement: content remains visible without JavaScript. */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target as HTMLElement;
          const siblings = target.parentElement ? Array.from(target.parentElement.children) : [];
          const delay = Math.min(siblings.indexOf(target) * 55, 220);
          const animation = target.animate(
            [
              { opacity: 0, transform: "translateY(18px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 650, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" }
          );
          animations.add(animation);
          animation.onfinish = () => animations.delete(animation);
          observer.unobserve(target);
        });
      },
      { threshold: 0.06 }
    );
    function observe() {
      root?.querySelectorAll(".reveal, .stagger > *, .recipe-card, .catalog-card").forEach((el) => {
        if (!el.hasAttribute("data-reveal-observed")) {
          el.setAttribute("data-reveal-observed", "");
          observer.observe(el);
        }
      });
    }
    observe();
    const mutations = new MutationObserver(observe);
    mutations.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      animations.forEach((animation) => animation.cancel());
      root
        .querySelectorAll("[data-reveal-observed]")
        .forEach((el) => el.removeAttribute("data-reveal-observed"));
    };
  }, [pathname]);
  return (
    <div ref={ref} className="motion-root">
      {children}
    </div>
  );
}
