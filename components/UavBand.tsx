"use client";

import { useEffect, useRef, useState } from "react";
import { conceptualNotice } from "@/content/portfolio";
import UavFallback from "./UavFallback";
import UavScene from "./UavScene";

export default function UavBand() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(node);

    // If the band never reports as visible (background tab, unusual layout),
    // mount anyway so the figure is never stuck on the still frame.
    const fallback = window.setTimeout(() => setVisible(true), 3000);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <figure className="uav" ref={ref}>
      <div className="uav__frame">{visible ? <UavScene /> : <UavFallback />}</div>
      <figcaption className="uav__caption">
        <span className="uav__badge">Conceptual</span>
        {conceptualNotice}
      </figcaption>
    </figure>
  );
}
