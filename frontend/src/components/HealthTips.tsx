"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Activity, Coffee, ShieldCheck } from 'lucide-react';

const tips = [
  { text: "Stay hydrated by drinking at least 8 glasses of water a day.", icon: Coffee, color: "text-blue-500" },
  { text: "Regular check-ups are key to preventing chronic diseases.", icon: Heart, color: "text-red-500" },
  { text: "Wash your hands frequently to prevent the spread of germs.", icon: ShieldCheck, color: "text-green-500" },
  { text: "Aim for 30 minutes of moderate physical activity daily.", icon: Activity, color: "text-orange-500" }
];

export function HealthTips() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % tips.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const TipIcon = tips[index].icon;

  return (
    <div className="bg-white rounded-2xl shadow-md border p-8 overflow-hidden relative min-h-[160px] flex items-center h-full">
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="flex items-center space-x-6 w-full"
        >
          <div className={`p-4 rounded-full bg-gray-50 ${tips[index].color}`}>
            <TipIcon size={48} />
          </div>
          <div>
            <h3 className="text-gray-400 font-semibold uppercase tracking-wider text-sm mb-2">Health Tip</h3>
            <p className="text-2xl font-medium text-gray-800 leading-snug">{tips[index].text}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
