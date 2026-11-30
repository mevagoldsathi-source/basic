"use client";
import { useEffect, useRef } from "react";
import { initHero } from "@/lib/heroScene";

export default function HeroFx() {
  const ref = useRef(null);
  useEffect(() => {
    let destroy, dead = false;
    initHero(ref.current, ref.current?.closest(".hero")).then(d => { dead ? d?.() : (destroy = d); }).catch(() => {});
    return () => { dead = true; destroy?.(); };
  }, []);
  return <canvas id="heroFx" ref={ref} aria-hidden="true" />;
}
