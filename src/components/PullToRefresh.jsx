import React, { useRef, useState } from "react";
import { Loader2 } from "lucide-react";

export default function PullToRefresh({ onRefresh, children }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);

  const onTouchStart = (e) => {
    if (window.scrollY <= 0 && !refreshing) {
      startY.current = e.touches[0].clientY;
      pulling.current = true;
    } else {
      pulling.current = false;
    }
  };

  const onTouchMove = (e) => {
    if (!pulling.current || refreshing) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0) setPull(Math.min(dy * 0.4, 70));
  };

  const onTouchEnd = async () => {
    if (pull > 50) {
      setRefreshing(true);
      setPull(0);
      pulling.current = false;
      try {
        await onRefresh?.();
      } finally {
        setRefreshing(false);
      }
    } else {
      setPull(0);
      pulling.current = false;
    }
  };

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div style={{ transform: `translateY(${pull}px)` }} className="transition-transform duration-150">
        <div className="flex justify-center" style={{ height: refreshing ? 28 : pull }}>
          {(refreshing || pull > 0) && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
        </div>
        {children}
      </div>
    </div>
  );
}
