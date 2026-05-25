"use client";

import { useState, useRef, useEffect } from "react";
import { Node } from "../lib/types";

interface NodeCardProps {
  node: Node;
  selected: boolean;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
}

export default function NodeCard({
  node,
  selected,
  onSelect,
  onMove,
}: NodeCardProps) {
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, nodeX: 0, nodeY: 0 });
  const hasMoved = useRef(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    hasMoved.current = false;
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      nodeX: node.x,
      nodeY: node.y,
    };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        hasMoved.current = true;
      }
      onMove(
        node.id,
        Math.round(dragStart.current.nodeX + dx),
        Math.round(dragStart.current.nodeY + dy)
      );
    };
    const handleUp = () => {
      setDragging(false);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragging, node.id, onMove]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasMoved.current) {
      onSelect(node.id);
    }
  };

  return (
    <div
      className={`absolute rounded-xl border p-4 w-48 cursor-grab active:cursor-grabbing select-none transition-shadow ${
        selected
          ? "border-accent bg-slate-800 shadow-lg shadow-accent/20"
          : "border-slate-700 bg-slate-900 hover:border-slate-600"
      } ${dragging ? "shadow-2xl z-50" : "z-10"}`}
      style={{ left: node.x, top: node.y }}
      onMouseDown={handleMouseDown}
      onClick={handleClick}
    >
      {node.completed && (
        <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold shadow-md">
          &#10003;
        </div>
      )}
      <h3 className="font-bold text-sm text-slate-200 mb-1 leading-tight">
        {node.title}
      </h3>
      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
        {node.description}
      </p>
      {node.resources.length > 0 && (
        <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded-full bg-slate-800 text-xs text-slate-500 border border-slate-700">
          {node.resources.length} resource{node.resources.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}
