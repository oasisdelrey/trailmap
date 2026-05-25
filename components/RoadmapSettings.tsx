"use client";

import { useState, useEffect } from "react";
import { Roadmap } from "../lib/types";
import ProgressBar from "./ProgressBar";

interface RoadmapSettingsProps {
  roadmap: Roadmap;
  onUpdate: (title: string, description: string) => void;
  onAddNode: () => void;
  onDelete: () => void;
}

export default function RoadmapSettings({
  roadmap,
  onUpdate,
  onAddNode,
  onDelete,
}: RoadmapSettingsProps) {
  const [title, setTitle] = useState(roadmap.title);
  const [description, setDescription] = useState(roadmap.description);

  useEffect(() => {
    setTitle(roadmap.title);
    setDescription(roadmap.description);
  }, [roadmap.id, roadmap.title, roadmap.description]);

  const commitChanges = () => {
    onUpdate(title, description);
  };

  const completed = roadmap.nodes.filter((n) => n.completed).length;
  const total = roadmap.nodes.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(roadmap, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${roadmap.title
      .replace(/\s+/g, "-")
      .toLowerCase()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(evt.target?.result as string);
        if (data.title) {
          onUpdate(data.title, data.description || "");
        }
      } catch {
        alert("Invalid JSON file. Could not parse.");
      }
    };
    reader.readAsText(file);
    // Reset so re-selecting the same file triggers onChange
    e.target.value = "";
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
        Roadmap Settings
      </h3>

      <div>
        <label className="block text-xs text-slate-400 mb-1">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commitChanges}
          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-accent placeholder-slate-500"
          placeholder="Roadmap title"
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
          placeholder="What is this roadmap about?"
        />
      </div>

      <div className="p-3 bg-slate-800/50 rounded-lg space-y-2">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Stats
        </h4>
        <div className="text-sm text-slate-300 space-y-1">
          <p>
            Total nodes:{" "}
            <span className="text-slate-200 font-medium">{total}</span>
          </p>
          <p>
            Completed:{" "}
            <span className="text-green-400 font-medium">{completed}</span>
          </p>
        </div>
        {total > 0 && (
          <div className="pt-1">
            <ProgressBar completed={completed} total={total} />
          </div>
        )}
        {total === 0 && (
          <p className="text-xs text-slate-500 italic">
            No nodes yet. Add one to get started.
          </p>
        )}
      </div>

      <button
        onClick={onAddNode}
        className="w-full py-2 px-4 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium transition-colors"
      >
        + Add Node
      </button>

      <div className="pt-2 border-t border-slate-700 space-y-2">
        <button
          onClick={handleExport}
          className="w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm transition-colors"
        >
          Export as JSON
        </button>

        <label className="block w-full py-2 px-4 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm text-center cursor-pointer transition-colors">
          Import JSON
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </label>
      </div>

      <div className="pt-4 border-t border-slate-700">
        <button
          onClick={() => {
            if (confirm("Delete this roadmap?")) onDelete();
          }}
          className="w-full py-2 px-4 bg-red-900/50 hover:bg-red-800/50 text-red-400 border border-red-900/50 rounded-lg text-sm transition-colors"
        >
          Delete Roadmap
        </button>
      </div>
    </div>
  );
}
