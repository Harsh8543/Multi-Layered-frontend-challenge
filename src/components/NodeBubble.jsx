import React from "react";
import { motion } from "framer-motion";

export default function NodeBubble({ label, color }) {
  return (
    <motion.div
      className="flex items-center justify-center text-white font-semibold rounded-full shadow-lg"
      style={{
        width: 100,
        height: 100,
        background: `linear-gradient(to bottom right, ${color}, #ffffff33)`,
      }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.2 }}
      transition={{ type: "spring", stiffness: 120 }}
    >
      {label}
    </motion.div>
  );
}
