"use client";

import { useReducer, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import RoadmapCanvas from "../components/RoadmapCanvas";
import NodeForm from "../components/NodeForm";
import RoadmapSettings from "../components/RoadmapSettings";
import { Roadmap, Node } from "../lib/types";
import { loadRoadmaps, saveRoadmaps, generateId } from "../lib/storage";
import { sampleRoadmap } from "../lib/sampleRoadmap";

type Action =
  | { type: "SET_ROADMAPS"; payload: Roadmap[] }
  | { type: "ADD_ROADMAP" }
  | { type: "DELETE_ROADMAP"; payload: string }
  | { type: "SELECT_ROADMAP"; payload: string }
  | { type: "SELECT_NODE"; payload: string | null }
  | { type: "ADD_NODE"; payload: { roadmapId: string } }
  | {
      type: "UPDATE_NODE";
      payload: { roadmapId: string; nodeId: string; updates: Partial<Node> };
    }
  | { type: "DELETE_NODE"; payload: { roadmapId: string; nodeId: string } }
  | {
      type: "TOGGLE_NODE_COMPLETE";
      payload: { roadmapId: string; nodeId: string };
    }
  | { type: "ADD_EDGE"; payload: { roadmapId: string; from: string; to: string } }
  | { type: "REMOVE_EDGE"; payload: { roadmapId: string; edgeId: string } }
  | {
      type: "UPDATE_ROADMAP_SETTINGS";
      payload: { roadmapId: string; title: string; description: string };
    };

interface State {
  roadmaps: Roadmap[];
  selectedRoadmapId: string | null;
  selectedNodeId: string | null;
}

function reducer(state: State, action: Action): State {
  const now = new Date().toISOString();

  switch (action.type) {
    case "SET_ROADMAPS":
      return { ...state, roadmaps: action.payload };

    case "ADD_ROADMAP": {
      const newRm: Roadmap = {
        id: generateId(),
        title: "New Roadmap",
        description: "",
        nodes: [],
        edges: [],
        createdAt: now,
        updatedAt: now,
      };
      return {
        ...state,
        roadmaps: [...state.roadmaps, newRm],
        selectedRoadmapId: newRm.id,
        selectedNodeId: null,
      };
    }

    case "DELETE_ROADMAP": {
      const filtered = state.roadmaps.filter((r) => r.id !== action.payload);
      const newSelected =
        state.selectedRoadmapId === action.payload
          ? filtered.length > 0
            ? filtered[0].id
            : null
          : state.selectedRoadmapId;
      return {
        ...state,
        roadmaps: filtered,
        selectedRoadmapId: newSelected,
        selectedNodeId: null,
      };
    }

    case "SELECT_ROADMAP":
      return { ...state, selectedRoadmapId: action.payload, selectedNodeId: null };

    case "SELECT_NODE":
      return { ...state, selectedNodeId: action.payload };

    case "ADD_NODE": {
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) => {
          if (r.id !== action.payload.roadmapId) return r;
          const newNode: Node = {
            id: generateId(),
            title: "New Node",
            description: "",
            resources: [],
            completed: false,
            completedAt: null,
            x: 150 + Math.floor(Math.random() * 400),
            y: 150 + Math.floor(Math.random() * 300),
          };
          return { ...r, nodes: [...r.nodes, newNode], updatedAt: now };
        }),
      };
    }

    case "UPDATE_NODE":
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) =>
          r.id !== action.payload.roadmapId
            ? r
            : {
                ...r,
                nodes: r.nodes.map((n) =>
                  n.id === action.payload.nodeId
                    ? { ...n, ...action.payload.updates }
                    : n
                ),
                updatedAt: now,
              }
        ),
      };

    case "DELETE_NODE":
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) =>
          r.id !== action.payload.roadmapId
            ? r
            : {
                ...r,
                nodes: r.nodes.filter((n) => n.id !== action.payload.nodeId),
                edges: r.edges.filter(
                  (e) =>
                    e.from !== action.payload.nodeId &&
                    e.to !== action.payload.nodeId
                ),
                updatedAt: now,
              }
        ),
        selectedNodeId:
          state.selectedNodeId === action.payload.nodeId
            ? null
            : state.selectedNodeId,
      };

    case "TOGGLE_NODE_COMPLETE":
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) =>
          r.id !== action.payload.roadmapId
            ? r
            : {
                ...r,
                nodes: r.nodes.map((n) =>
                  n.id !== action.payload.nodeId
                    ? n
                    : {
                        ...n,
                        completed: !n.completed,
                        completedAt: n.completed ? null : now,
                      }
                ),
                updatedAt: now,
              }
        ),
      };

    case "ADD_EDGE": {
      const { roadmapId, from, to } = action.payload;
      if (from === to) return state;
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) =>
          r.id !== roadmapId
            ? r
            : {
                ...r,
                edges: r.edges.some((e) => e.from === from && e.to === to)
                  ? r.edges
                  : [
                      ...r.edges,
                      { id: generateId(), from, to },
                    ],
                updatedAt: now,
              }
        ),
      };
    }

    case "REMOVE_EDGE":
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) =>
          r.id !== action.payload.roadmapId
            ? r
            : {
                ...r,
                edges: r.edges.filter((e) => e.id !== action.payload.edgeId),
                updatedAt: now,
              }
        ),
      };

    case "UPDATE_ROADMAP_SETTINGS":
      return {
        ...state,
        roadmaps: state.roadmaps.map((r) =>
          r.id !== action.payload.roadmapId
            ? r
            : {
                ...r,
                title: action.payload.title,
                description: action.payload.description,
                updatedAt: now,
              }
        ),
      };

    default:
      return state;
  }
}

export default function Home() {
  const [state, dispatch] = useReducer(reducer, {
    roadmaps: [],
    selectedRoadmapId: null,
    selectedNodeId: null,
  });

  useEffect(() => {
    const loaded = loadRoadmaps();
    if (loaded.length === 0) {
      dispatch({ type: "SET_ROADMAPS", payload: [sampleRoadmap] });
      dispatch({ type: "SELECT_ROADMAP", payload: sampleRoadmap.id });
    } else {
      dispatch({ type: "SET_ROADMAPS", payload: loaded });
      dispatch({ type: "SELECT_ROADMAP", payload: loaded[0].id });
    }
  }, []);

  useEffect(() => {
    if (state.roadmaps.length > 0) {
      const timer = setTimeout(() => saveRoadmaps(state.roadmaps), 3000);
      return () => clearTimeout(timer);
    }
  }, [state.roadmaps]);

  const currentRoadmap = state.roadmaps.find(
    (r) => r.id === state.selectedRoadmapId
  );
  const selectedNode =
    currentRoadmap?.nodes.find((n) => n.id === state.selectedNodeId) ?? null;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        roadmaps={state.roadmaps}
        selectedRoadmapId={state.selectedRoadmapId}
        onSelect={(id) =>
          dispatch({ type: "SELECT_ROADMAP", payload: id })
        }
        onAdd={() => dispatch({ type: "ADD_ROADMAP" })}
        onDelete={(id) =>
          dispatch({ type: "DELETE_ROADMAP", payload: id })
        }
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        {currentRoadmap ? (
          <div className="flex-1 flex">
            <div className="flex-1 overflow-hidden relative">
              <RoadmapCanvas
                roadmap={currentRoadmap}
                selectedNodeId={state.selectedNodeId}
                onSelectNode={(id) =>
                  dispatch({ type: "SELECT_NODE", payload: id })
                }
                onUpdateNode={(nodeId, updates) =>
                  dispatch({
                    type: "UPDATE_NODE",
                    payload: {
                      roadmapId: currentRoadmap.id,
                      nodeId,
                      updates,
                    },
                  })
                }
              />
            </div>
            <aside className="w-80 border-l border-slate-700 overflow-y-auto bg-slate-900/50 shrink-0">
              {selectedNode ? (
                <NodeForm
                  node={selectedNode}
                  allNodes={currentRoadmap.nodes}
                  edges={currentRoadmap.edges}
                  onUpdate={(updates) =>
                    dispatch({
                      type: "UPDATE_NODE",
                      payload: {
                        roadmapId: currentRoadmap.id,
                        nodeId: selectedNode.id,
                        updates,
                      },
                    })
                  }
                  onDelete={() =>
                    dispatch({
                      type: "DELETE_NODE",
                      payload: {
                        roadmapId: currentRoadmap.id,
                        nodeId: selectedNode.id,
                      },
                    })
                  }
                  onToggleComplete={() =>
                    dispatch({
                      type: "TOGGLE_NODE_COMPLETE",
                      payload: {
                        roadmapId: currentRoadmap.id,
                        nodeId: selectedNode.id,
                      },
                    })
                  }
                  onAddEdge={(from, to) =>
                    dispatch({
                      type: "ADD_EDGE",
                      payload: {
                        roadmapId: currentRoadmap.id,
                        from,
                        to,
                      },
                    })
                  }
                  onRemoveEdge={(edgeId) =>
                    dispatch({
                      type: "REMOVE_EDGE",
                      payload: {
                        roadmapId: currentRoadmap.id,
                        edgeId,
                      },
                    })
                  }
                />
              ) : (
                <RoadmapSettings
                  roadmap={currentRoadmap}
                  onUpdate={(title, description) =>
                    dispatch({
                      type: "UPDATE_ROADMAP_SETTINGS",
                      payload: {
                        roadmapId: currentRoadmap.id,
                        title,
                        description,
                      },
                    })
                  }
                  onAddNode={() =>
                    dispatch({
                      type: "ADD_NODE",
                      payload: { roadmapId: currentRoadmap.id },
                    })
                  }
                  onDelete={() =>
                    dispatch({
                      type: "DELETE_ROADMAP",
                      payload: currentRoadmap.id,
                    })
                  }
                />
              )}
            </aside>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500">
            <div className="text-center space-y-2">
              <p className="text-2xl font-light">No Roadmap Selected</p>
              <p className="text-sm text-slate-600">
                Create a new roadmap or select one from the sidebar.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
