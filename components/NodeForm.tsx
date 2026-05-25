"use client";

import { useState, useEffect } from "react";
import { Node, Edge } from "../lib/types";

interface NodeFormProps {
  node: Node;
  allNodes: Node[];
  edges: Edge[];
  onUpdate: (updates: Partial<Node>) => void;
  onDelete: () => void;
  onToggleComplete: () => void;
  onAddEdge: (from: string, to: string) => void;
  onRemoveEdge: (edgeId: string) => void;
}

export default function NodeForm({
  node,
  allNodes,
  edges,
  onUpdate,
  onDelete,
  onToggleComplete,
  onAddEdge,
  onRemoveEdge,
}: NodeFormProps) {
  const [title, setTitle] = useState(node.title);
  const [description, setDescription] = useState(node.description);
  const [resources, setResources] = useState<string[]>(node.resources);

  useEffect(() => {
    setTitle(node.title);
    setDescription(node.description);
    setResources(node.resources);
  }, [node.id, node.title, node.description, node.resources]);

  const commitChanges = () => {
    const cleaned = resources.filter((r) => r.trim() !== "");
    onUpdate({ title, description, resources: cleaned });
  };

  const addResource = () => setResources([...resources, ""]);
  const removeResource = (i: number) =>
    setResources(resources.filter((_, idx) => idx !== i));
  const updateResource = (i: number, v: string) => {
    const next = [...resources];
    next[i] = v;
    setResources(next);
  };

  const incomingEdges = edges.filter((e) => e.to === node.id);
  const existingPrereqIds = new Set(incomingEdges.map((e) => e.from));

  const togglePrereq = (otherId: string) => {
    const existing = incomingEdges.find((e) => e.from === otherId);
    if (existing) {
      onRemoveEdge(existing.id);
    } else {
      onAddEdge(otherId, node.id);
    }
  };

  const otherNodes = allNodes.filter((n) => n.id !== node.id);

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
        Node Editor
      </h3>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commitChanges}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-accent placeholder-slate-500"
          placeholder="Node title"
        />
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={commitChanges}
          rows={3}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-accent resize-none placeholder-slate-500"
          placeholder="What will you learn?"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="block text-xs text-slate-400">Resources</label>
          <button
            onClick={addResource}
            className="text-xs text-accent hover:text-accent-hover transition-colors"
          >
            + Add
          </button>
        </div>
        <div className="space-y-1">
          {resources.map((r, i) => (
            <div key={i} className="flex gap-1">
              <input
                value={r}
                onChange={(e) => updateResource(i, e.target.value)}
                onBlur={commitChanges}
                placeholder="URL or note..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-accent placeholder-slate-500"
              />
              <button
                onClick={() => removeResource(i)}
                className="text-slate-500 hover:text-red-400 text-xs px-1 transition-colors"
              >
                &#10005;
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-700">
        <button
          onClick={onToggleComplete}
          className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
            node.completed
              ? "bg-slate-700 text-slate-300 hover:bg-slate-600"
              : "bg-green-600 hover:bg-green-500 text-white"
          }`}
        >
          {node.completed ? "Mark Incomplete" : "Mark Complete"}
        </button>
      </div>

      <div className="pt-2 border-t border-slate-700">
        <label className="block text-xs text-slate-400 mb-2">
          Prerequisites
        </label>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {otherNodes.length === 0 && (
            <p className="text-xs text-slate-500 italic">
              No other nodes in this roadmap
            </p>
          )}
          {otherNodes.map((other) => {
            const isPrereq = existingPrereqIds.has(other.id);
            return (
              <label
                key={other.id}
                className={`flex items-center gap-2 p-2 rounded cursor-pointer text-xs transition-colors ${
                  isPrereq
                    ? "bg-accent/10 text-slate-200"
                    : "text-slate-400 hover:bg-slate-800"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isPrereq}
                  onChange={() => togglePrereq(other.id)}
                  className="rounded border-slate-600 text-accent focus:ring-accent focus:ring-offset-0 bg-slate-800"
                />
                <span className="truncate">{other.title}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-700">
        <button
          onClick={() => {
            if (confirm("Delete this node?")) onDelete();
          }}
          className="w-full py-2 px-4 bg-red-900/50 hover:bg-red-800/50 text-red-400 border border-red-900/50 rounded-lg text-sm transition-colors"
        >
          Delete Node
        </button>
      </div>
    </div>
  );
}
