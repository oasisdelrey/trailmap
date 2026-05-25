export interface Node {
  id: string;
  title: string;
  description: string;
  resources: string[];
  completed: boolean;
  completedAt: string | null;
  x: number;
  y: number;
}

export interface Edge {
  id: string;
  from: string;
  to: string;
}

export interface Roadmap {
  id: string;
  title: string;
  description: string;
  nodes: Node[];
  edges: Edge[];
  createdAt: string;
  updatedAt: string;
}
