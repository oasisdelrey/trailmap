"use client";

import { Roadmap } from "../lib/types";
import ProgressBar from "./ProgressBar";

interface SidebarProps {
  roadmaps: Roadmap[];
  selectedRoadmapId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({
  roadmaps,
  selectedRoadmapId,
  onSelect,
  onAdd,
  onDelete,
}: SidebarProps) {
  return (
    <aside className="w-60 border-r border-slate-700 bg-slate-900 flex flex-col h-full shrink-0">
      <div className="p-4 border-b border-slate-700">
        <h2 className="text-base font-bold text-slate-200">My Roadmaps</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {roadmaps.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-8 italic">
            No roadmaps yet
          </p>
        )}
        {roadmaps.map((rm) => {
          const completed = rm.nodes.filter((n) => n.completed).length;
          const total = rm.nodes.length;
          const isActive = rm.id === selectedRoadmapId;
          return (
            <div
              key={rm.id}
              className={`group p-3 rounded-lg cursor-pointer transition-all ${
                isActive
                  ? "bg-slate-800 border-l-2 border-accent"
                  : "hover:bg-slate-800/50 border-l-2 border-transparent"
              }`}
              onClick={() => onSelect(rm.id)}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-sm text-slate-200 truncate">
                  {rm.title}
                </h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete "${rm.title}"?`)) onDelete(rm.id);
                  }}
                  className="text-slate-600 hover:text-red-400 text-xs p-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  title="Delete roadmap"
                >
                  &#10005;
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {total} node{total !== 1 ? "s" : ""}
              </p>
              {total > 0 && (
                <div className="mt-2">
                  <ProgressBar completed={completed} total={total} />
                </div>
              )}
              <p className="text-xs text-slate-600 mt-1">
                {new Date(rm.updatedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-slate-700">
        <button
          onClick={onAdd}
          className="w-full py-2 px-4 bg-accent hover:bg-accent-hover text-white rounded-lg text-sm font-medium transition-colors"
        >
          + New Roadmap
        </button>
      </div>
    </aside>
  );
}
