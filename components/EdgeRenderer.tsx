"use client";

import { Edge, Node } from "../lib/types";

interface EdgeRendererProps {
  edges: Edge[];
  nodes: Node[];
}

const NODE_WIDTH = 192;
const NODE_HEIGHT = 80;

export default function EdgeRenderer({ edges, nodes }: EdgeRendererProps) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      style={{ minWidth: "100%", minHeight: "100%" }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="7"
          refX="10"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
        </marker>
      </defs>
      {edges.map((edge) => {
        const fromNode = nodeMap.get(edge.from);
        const toNode = nodeMap.get(edge.to);
        if (!fromNode || !toNode) return null;
        return (
          <line
            key={edge.id}
            x1={fromNode.x + NODE_WIDTH / 2}
            y1={fromNode.y + NODE_HEIGHT}
            x2={toNode.x + NODE_WIDTH / 2}
            y2={toNode.y}
            stroke="#475569"
            strokeWidth="2"
            markerEnd="url(#arrowhead)"
          />
        );
      })}
    </svg>
  );
}
