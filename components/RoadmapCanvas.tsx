"use client";

import { Roadmap, Node } from "../lib/types";
import NodeCard from "./NodeCard";
import EdgeRenderer from "./EdgeRenderer";

interface RoadmapCanvasProps {
  roadmap: Roadmap;
  selectedNodeId: string | null;
  onSelectNode: (id: string | null) => void;
  onUpdateNode: (nodeId: string, updates: Partial<Node>) => void;
}

export default function RoadmapCanvas({
  roadmap,
  selectedNodeId,
  onSelectNode,
  onUpdateNode,
}: RoadmapCanvasProps) {
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onSelectNode(null);
    }
  };

  const handleNodeMove = (nodeId: string, x: number, y: number) => {
    onUpdateNode(nodeId, { x: Math.max(0, x), y: Math.max(0, y) });
  };

  const padding = 100;
  const maxX =
    roadmap.nodes.length > 0
      ? Math.max(...roadmap.nodes.map((n) => n.x + 300), 800)
      : 800;
  const maxY =
    roadmap.nodes.length > 0
      ? Math.max(...roadmap.nodes.map((n) => n.y + 200), 600)
      : 600;

  return (
    <div
      className="relative w-full h-full overflow-auto bg-slate-950/50"
      onClick={handleCanvasClick}
    >
      <div
        className="relative"
        style={{
          width: maxX + padding,
          height: maxY + padding,
          minWidth: "100%",
          minHeight: "100%",
        }}
      >
        <EdgeRenderer edges={roadmap.edges} nodes={roadmap.nodes} />
        {roadmap.nodes.map((node) => (
          <NodeCard
            key={node.id}
            node={node}
            selected={node.id === selectedNodeId}
            onSelect={onSelectNode}
            onMove={handleNodeMove}
          />
        ))}
        {roadmap.nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-slate-600">
              <p className="text-lg mb-1">Empty Roadmap</p>
              <p className="text-sm">
                Use the &quot;+ Add Node&quot; button to get started.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
