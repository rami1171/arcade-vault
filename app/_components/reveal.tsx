"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Sección que aparece al entrar en pantalla. Portado de useReveal (home.jsx).
export default function Reveal({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    // Con cacheComponents la ruta se oculta sin desmontarse: el efecto se limpia y re-ejecuta.
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`${className} reveal`}>
      {children}
    </section>
  );
}
