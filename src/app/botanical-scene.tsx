"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import botanicalPhoto from "../../public/images/botanical-water-hero-still.webp";

export default function BotanicalScene() {
  const backgroundRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const background = backgroundRef.current;
    if (!background) return;
    if (!("IntersectionObserver" in window)) {
      background.setAttribute("data-motion-active", "");
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      background.toggleAttribute("data-motion-active", entry.intersectionRatio >= 0.25);
    }, { threshold: 0.25 });

    observer.observe(background);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="hero-background" ref={backgroundRef} aria-hidden="true">
      <div className="hero-image">
        <div className="hero-photo">
          <div className="hero-scene">
            <Image
              src={botanicalPhoto}
              alt=""
              fill
              sizes="(min-width: 768px) max(70vw, 570px), (max-width: 600px) max(166vw, 600px), max(100vw, 500px)"
              fetchPriority="high"
              loading="eager"
              placeholder="blur"
              onLoad={() => backgroundRef.current?.setAttribute("data-photo-ready", "")}
            />
            <div className="motion-drop" />
            <div className="motion-ripples"><span /><span /></div>
          </div>
        </div>
        <div className="motion-light" />
      </div>
    </div>
  );
}
