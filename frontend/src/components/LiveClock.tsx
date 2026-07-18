"use client";
import React, { useState, useEffect } from 'react';

export function LiveClock() {
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!mounted) {
    return (
      <div className="text-right opacity-0">
        <div className="text-3xl font-black tracking-tight">00:00:00</div>
        <div className="text-sm uppercase tracking-widest">---</div>
      </div>
    );
  }

  return (
    <div className="text-right">
      <div className="text-3xl font-black text-gray-800 tracking-tight">
        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </div>
      <div className="text-sm font-semibold text-gray-500 uppercase tracking-widest">
        {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
      </div>
    </div>
  );
}
