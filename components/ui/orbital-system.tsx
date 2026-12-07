"use client";

import Image from "next/image";

export function SculptedOrbitalSystem({ reducedMotion = false }: { reducedMotion?: boolean }) {
  return (
    <div
      className={`hero-globe-stage${reducedMotion ? " is-reduced-motion" : ""}`}
      aria-hidden="true"
    >
      <div className="hero-globe-halo" />
      <div className="hero-globe-spin">
        <Image
          src="/images/hero-globe.png"
          alt=""
          width={586}
          height={586}
          preload
          className="hero-globe-img"
        />
      </div>
    </div>
  );
}
