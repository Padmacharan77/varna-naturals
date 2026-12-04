"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import botanicalPhoto from "../../public/images/botanical-water-hero.webp";

export default function BotanicalScene() {
  const backgroundRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const background = backgroundRef.current;
    if (!background || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      background.toggleAttribute("data-motion-active", entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });

    observer.observe(background);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="hero-background" ref={backgroundRef} data-motion-active="" aria-hidden="true">
      <div className="hero-image">
        <div className="hero-photo">
          <Image
            src={botanicalPhoto}
            alt=""
            fill
            sizes="(min-width: 768px) 70vw, 100vw"
            fetchPriority="high"
            loading="eager"
            placeholder="blur"
          />
          <div className="motion-drop" />
          <div className="motion-ripples"><span /><span /><span /></div>
        </div>
        <div className="motion-light" />
      </div>
    </div>
  );
}
