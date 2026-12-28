"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Bloque que aparece al entrar en pantalla. Portado de useReveal (home.jsx).
type Props = {
  as?: "section" | "div";
  className: string;
  children: ReactNode;
  "aria-hidden"?: boolean;
};

export default function Reveal({ as: Tag = "section", className, children, ...rest }: Props) {
  const ref = useRef<HTMLElement & HTMLDivElement>(null);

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
    <Tag ref={ref} className={`${className} reveal`} {...rest}>
      {children}
    </Tag>
  );
}
