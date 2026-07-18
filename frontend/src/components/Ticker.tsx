"use client";
import React from 'react';
import { motion } from 'framer-motion';

export function Ticker({ messages }: { messages: string[] }) {
  const content = messages.join('   •   ');
  return (
    <div className="w-full bg-blue-900 text-white py-3 overflow-hidden whitespace-nowrap shadow-inner flex items-center relative z-50">
      <div className="bg-blue-600 px-6 py-3 font-bold uppercase tracking-wider absolute left-0 z-10 h-full flex items-center shadow-lg">
        Clinic Updates
      </div>
      <motion.div
        className="inline-block pl-[250px] font-semibold text-blue-100 text-xl"
        animate={{ x: [0, -2500] }}
        transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
      >
        {content}   •   {content}
      </motion.div>
    </div>
  );
}
