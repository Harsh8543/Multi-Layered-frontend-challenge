
import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function MultiLayerCanvas({ initialConfig }) {
  // ------------------------
  // Configuration & defaults
  // ------------------------
  const config = initialConfig || {
    canvas: { width: 1200, height: 700, background: "#0b0b0b" },
    layers: [
      {
        id: "root",
        title: "Water Cycle",
        bg: "#0b0b0b",
        nodes: [
          {
            id: "water-node",
            x: 0.5,
            y: 0.5,
            r: 70,
            color: "#bff3e0",
            label: "Water Cycle",
            childrenLayerId: "layer1",
          },
        ],
      },
      {
        id: "layer1",
        title: "Overview",
        bg: "#78b6aa",
        nodes: [
          {
            id: "what",
            x: 0.33,
            y: 0.5,
            r: 90,
            color: "#f7c9b3",
            label: "What is it ?",
            childrenLayerId: null,
          },
          {
            id: "levels",
            x: 0.67,
            y: 0.5,
            r: 90,
            color: "#f7c9b3",
            label: "④ Levels",
            childrenLayerId: "layer2",
          },
        ],
      },
      {
        id: "layer2",
        title: "Levels",
        bg: "#c89b88",
        nodes: [
          {
            id: "evap",
            x: 0.69,
            y: 0.38,
            r: 85,
            color: "#8ed1f0",
            label: "1. Evaporation",
          },
          {
            id: "cond",
            x: 0.5,
            y: 0.72,
            r: 85,
            color: "#8ed1f0",
            label: "2. Condensation",
          },
          {
            id: "prec",
            x: 0.2,
            y: 0.5,
            r: 85,
            color: "#8ed1f0",
            label: "3. Precipitation",
          },
          {
            id: "collect",
            x: 0.5,
            y: 0.15,
            r: 85,
            color: "#8ed1f0",
            label: "4. Collection",
          },
        ],
      },
      // Example detail layer for Level 4
      {
        id: "layer3",
        title: "Detail",
        bg: "#ffe5d4",
        nodes: [
          {
            id: "detail1",
            x: 0.5,
            y: 0.5,
            r: 100,
            color: "#ffd6a5",
            label: "Detail Page",
          },
        ],
      },
    ],
  };

  const layers = config.layers;

  // ------------------------
  // Refs
  // ------------------------
  const containerRef = useRef(null);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  // ------------------------
  // Local state
  // ------------------------

  const [activeIndex, setActiveIndex] = useState(0);
  const [stack, setStack] = useState([layers[0].id]);

  const [bgColor, setBgColor] = useState(
    layers[0].bg || config.canvas.background || "#000"
  );

  const [scale, setScale] = useState(1);
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  const ANIM_MS = 380;

  const thresholds = [1.0, 1.6, 2.3, 3.2];

  // ------------------------
  // Helpers
  // ------------------------

  const toPx = useCallback(
    (nx, ny) => {
      const rect = containerRef.current?.getBoundingClientRect();
      const w = rect?.width || config.canvas.width;
      const h = rect?.height || config.canvas.height;
      return { x: nx * w, y: ny * h };
    },
    [config.canvas.width, config.canvas.height]
  );

  // ------------------------
  // Zoom / Layer control handlers
  // ------------------------

  const switchToLayer = useCallback(
    (targetIndex, originNode) => {
      if (targetIndex < 0 || targetIndex >= layers.length) return;

      const targetScale = thresholds[targetIndex] || 1 + targetIndex * 0.8;

      if (originNode && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const px = toPx(originNode.x, originNode.y).x;
        const py = toPx(originNode.x, originNode.y).y;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const tx = centerX - px * targetScale;
        const ty = centerY - py * targetScale;
        setTranslate({ x: tx, y: ty });
      }

      setScale(targetScale);

      setTimeout(() => {
        setActiveIndex(targetIndex);

        setStack((prev) => {
          const next = prev.slice();
          if (next[next.length - 1] !== layers[targetIndex].id)
            next.push(layers[targetIndex].id);
          return next;
        });

        setScale(1);
        setTranslate({ x: 0, y: 0 });
        setBgColor(layers[targetIndex].bg || bgColor);
      }, ANIM_MS);
    },

    [layers, thresholds, toPx, bgColor]
  );

  const zoomOut = useCallback(() => {
    if (stack.length <= 1) return; // already at root

    const prevId = stack[stack.length - 2];
    const prevIndex = layers.findIndex((l) => l.id === prevId);
    if (prevIndex === -1) return;

    setScale(0.8);
    setTranslate({ x: 0, y: 0 });

    setTimeout(() => {
      setStack((prev) => prev.slice(0, -1));
      setActiveIndex(prevIndex);
      setBgColor(layers[prevIndex].bg || bgColor);
      setScale(1);
      setTranslate({ x: 0, y: 0 });
    }, ANIM_MS - 30);
  }, [stack, layers, bgColor]);

  // ------------------------
  // Pointer & wheel events (pan, zoom)
  // ------------------------

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function onPointerDown(e) {
      if (e.button !== 0) return;
      dragging.current = true;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      el.setPointerCapture?.(e.pointerId);
    }

    function onPointerMove(e) {
      if (!dragging.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      setTranslate((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    }

    function onPointerUp(e) {
      dragging.current = false;
      el.releasePointerCapture?.(e.pointerId);
    }

    el.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  /**
   * Wheel handler:
   */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function onWheel(e) {
      e.preventDefault();

      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const currentLayer = layers[activeIndex];

      const found = currentLayer.nodes.find((n) => {
        const p = toPx(n.x, n.y);
        const dx = cx - p.x;
        const dy = cy - p.y;
        return Math.sqrt(dx * dx + dy * dy) <= n.r + 8;
      });

      if (!found) {
        if (e.deltaY > 0) zoomOut();
        return;
      }
      if (e.deltaY < 0) {
        const childLayerId = found.childrenLayerId;
        const childIndex = layers.findIndex((l) => l.id === childLayerId);
        if (childIndex !== -1) switchToLayer(childIndex, found);
      } else {
        // scroll down -> zoom out.
        zoomOut();
      }
    }

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [activeIndex, layers, switchToLayer, zoomOut, toPx]);

  // Right-click (contextmenu) to zoom out
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    function onContext(e) {
      e.preventDefault();
      zoomOut();
    }

    el.addEventListener("contextmenu", onContext);
    return () => el.removeEventListener("contextmenu", onContext);
  }, [zoomOut]);

  // ------------------------
  // Node click handler (left-click)
  // ------------------------
  function onNodeClick(e, node) {
    e.stopPropagation();

    const childId = node.childrenLayerId;
    const childIndex = layers.findIndex((l) => l.id === childId);
    if (childIndex !== -1) {
      switchToLayer(childIndex, node);
    }
  }

  // ------------------------
  // UI helpers
  // ------------------------

  function goHome() {
    setActiveIndex(0);
    setStack([layers[0].id]);
    setBgColor(layers[0].bg || config.canvas.background || "#000");
    setScale(1);
    setTranslate({ x: 0, y: 0 });
  }

  // ------------------------
  // Render helpers
  // ------------------------

  /**
   * LayerView
   */
  function LayerView({ layer, index }) {
    const rect = containerRef.current?.getBoundingClientRect() || {
      width: config.canvas.width,
      height: config.canvas.height,
    };
    const isActive = index === activeIndex;

    return (
      <motion.div
        key={layer.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: isActive ? 1 : 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.32 }}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: isActive ? "auto" : "none",
        }}
      >
        <div style={{ width: "100%", height: "100%", position: "relative" }}>
          {layer.nodes.map((node) => {
            const px = node.x * rect.width;
            const py = node.y * rect.height;

            return (
              <motion.div
                key={node.id}
                onClick={(e) => onNodeClick(e, node)}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                style={{
                  position: "absolute",
                  left: px - node.r,
                  top: py - node.r,
                  width: node.r * 2,
                  height: node.r * 2,
                  // O1: perfect circle style
                  borderRadius: 9999,
                  border: "5px solid rgba(0,0,0,0.85)",
                  background: node.color || "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: node.childrenLayerId ? "pointer" : "default",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
                  userSelect: "none",
                }}
              >
                <div style={{ textAlign: "center", padding: 8 }}>
                  <div style={{ fontSize: 18, fontWeight: 600 }}>
                    {node.label}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // ------------------------
  // Component render
  // ------------------------
  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        background: bgColor,
        display: "flex",
      }}
    >
      {/* Left column: Home + visited-layer bubbles */}
      <div
        style={{
          width: 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          paddingTop: 24,
        }}
      >
        <button
          onClick={goHome}
          aria-label="Home"
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            background: "#000",
            color: "#fff",
            boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
            border: "none",
            cursor: "pointer",
          }}
        >
          🏠
        </button>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {stack.map((lid, i) => {
            const li = layers.findIndex((l) => l.id === lid);
            const active = i === stack.length - 1;
            // defensive: if layer not found, skip rendering (shouldn't happen)
            if (li === -1) return null;

            return (
              <button
                key={lid}
                onClick={() => {
                  setActiveIndex(li);
                  setStack((prev) => prev.slice(0, i + 1));
                  setBgColor(layers[li].bg || bgColor);
                  setScale(1);
                  setTranslate({ x: 0, y: 0 });
                }}
                title={layers[li]?.title}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  background: layers[li]?.nodes?.[0]?.color || "#444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: active ? "0 6px 18px rgba(0,0,0,0.25)" : undefined,
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 8,
                    background: "#fff",
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Canvas area */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          touchAction: "none",
        }}
      >
        {/* Stage: apply translate & scale to this wrapper. After switching layer we reset transform to neutral. */}
        <motion.div
          animate={{ x: translate.x, y: translate.y, scale }}
          transition={{ type: "tween", duration: ANIM_MS / 1000 }}
          style={{ transformOrigin: "0 0", position: "absolute", inset: 0 }}
        >
          <AnimatePresence>
            {layers.map((layer, idx) => (
              <LayerView key={layer.id} layer={layer} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* HUD title */}
        <div
          style={{
            position: "absolute",
            left: 120,
            top: 12,
            padding: "8px 12px",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          {layers[activeIndex].title}
        </div>

        {/* Control hint */}
        <div
          style={{
            position: "absolute",
            left: 12,
            bottom: 12,
            padding: "8px 10px",
            background: "rgba(0,0,0,0.35)",
            color: "#fff",
            borderRadius: 8,
          }}
        >
          Left-click node to zoom-in · Right-click to go back · Scroll on node
          to zoom
        </div>
      </div>
    </div>
  );
}
