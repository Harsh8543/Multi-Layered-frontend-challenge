
// src/MultiLayerApp.jsx
import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

export default function MultiLayerApp() {
  const [active, setActive] = useState(null);
  const [stack, setStack] = useState([]);
  const layerMap = useRef(new Map());
  const canvas = useRef(null);

  // Define your layer hierarchy (like Water Cycle → Details → Layers)
  const layers = [
    {
      id: "watercycle",
      title: "Water Cycle",
      bg: "#3b82f6",
      nodes: [
        { id: "what", label: "What is it?", x: 40, y: 45, r: 45, bg: "#10b981" },
        { id: "layers", label: "4 Layers", x: 60, y: 50, r: 45, bg: "#f59e0b" },
      ],
    },
    {
      id: "layers",
      title: "4 Layers",
      bg: "#f59e0b",
      nodes: [
        { id: "layer1", label: "Layer 1", x: 30, y: 50, r: 40, bg: "#ef4444" },
        { id: "layer2", label: "Layer 2", x: 50, y: 30, r: 40, bg: "#3b82f6" },
        { id: "layer3", label: "Layer 3", x: 70, y: 50, r: 40, bg: "#10b981" },
        { id: "layer4", label: "Layer 4", x: 50, y: 70, r: 40, bg: "#9333ea" },
      ],
    },
  ];

  // Build a lookup for easy access
  useEffect(() => {
    const map = new Map();
    layers.forEach((layer) => map.set(layer.id, layer));
    layerMap.current = map;
  }, []);

  // Initialize with Water Cycle
  useEffect(() => {
    setActive(layers[0].id);
    setStack([layers[0].id]);
  }, []);

  const goToVisited = (index) => {
    setActive(stack[index]);
    setStack(stack.slice(0, index + 1));
  };

  const handleNodeClick = (node) => {
    const next = layerMap.current.get(node.id);
    if (next) {
      setActive(next.id);
      setStack((prev) => [...prev, next.id]);
    }
  };

  const currentLayer = layerMap.current.get(active);

  // Zoom/Animation states
  const [scale, setScale] = useState(1);
  const [origin, setOrigin] = useState("50% 50%");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = -e.deltaY;
    const zoomStep = delta > 0 ? 1.1 : 0.9;
    setScale((s) => clamp(s * zoomStep, 0.5, 2.5));
  };

  const handleCanvasClick = () => setScale((s) => clamp(s * 1.1, 0.5, 2.5));
  const handleContextMenu = (e) => {
    e.preventDefault();
    setScale((s) => clamp(s * 0.9, 0.5, 2.5));
  };

  return (
    <div className="flex flex-col items-center w-full h-screen bg-gray-50 p-4 select-none">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">
        Multi-Layered Visualization
      </h1>

      {/* Zoomable Canvas */}
      <motion.div
        ref={canvas}
        onWheel={handleWheel}
        onClick={handleCanvasClick}
        onContextMenu={handleContextMenu}
        className="multi-canvas relative w-[90%] max-w-4xl h-[450px] bg-white rounded-xl shadow-md overflow-hidden flex items-center justify-center"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: origin,
          transition: "transform 0.3s ease",
        }}
      >
        <AnimateLayer
          key={currentLayer?.id}
          layer={currentLayer}
          onNodeClick={handleNodeClick}
        />
      </motion.div>

      {/* History Stack */}
      <div className="flex flex-col gap-2 w-full max-w-md mt-6 bg-white rounded-xl p-3 shadow-sm border">
        <div className="font-semibold text-gray-700 text-sm mb-1">
          Navigation Stack
        </div>
        <div className="flex flex-col gap-2">
          {stack.map((id, i) => {
            const layer = layerMap.current.get(id);
            return (
              <button
                key={id}
                onClick={() => goToVisited(i)}
                className="flex items-center gap-3 w-full text-left p-2 rounded hover:bg-gray-50"
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    background: layer?.bg,
                    borderRadius: 999,
                  }}
                />
                <div className="text-sm">{layer?.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-xs text-gray-400 text-center mt-4">
        Controls: click/scroll-up to zoom in • right-click/scroll-down to zoom
        out
      </div>
    </div>
  );
}



function AnimateLayer({ layer, onNodeClick }) {
  return (
    <motion.div
      key={layer?.id}
      className="absolute inset-0"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.4 }}
    >
      {layer?.nodes.map((node) => (
        <Node key={node.id} node={node} onClick={onNodeClick} />
      ))}
    </motion.div>
  );
}




function Node({ node, onClick }) {
  const left = `calc(${node.x}% - ${node.r}px)`;
  const top = `calc(${node.y}% - ${node.r}px)`;

  return (
    <motion.div
      onClick={(e) => {
        e.stopPropagation();
        onClick(node);
      }}
      className="absolute flex items-center justify-center text-white font-semibold rounded-full shadow-lg cursor-pointer"
      style={{
        left,
        top,
        width: node.r * 2,
        height: node.r * 2,
        background: `linear-gradient(135deg, ${node.bg}, #ffffff33)`,
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
    >
      {node.label}
    </motion.div>
  );
}
