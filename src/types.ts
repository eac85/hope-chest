export const STAGES = [
  "To do",
  "Planning",
  "Fit testing",
  "Cutting",
  "Sewing",
  "Hemming",
  "Done",
] as const;

export type Stage = (typeof STAGES)[number];

export type FabricKind = "woven" | "knit";

export type Project = {
  id: string;
  name: string;
  fabricId: string | null;
  patternId: string | null;
  yardsNeeded: number | null;
  stage: Stage;
  nextStep: string;
  stuckReason: string;
};

export type Pattern = {
  id: string;
  name: string;
  kind: FabricKind;
  yardage: number;
  widthIn: number;
  fitNotes: string;
};

export type Fabric = {
  id: string;
  name: string;
  kind: FabricKind;
  widthIn: number;
  pieces: number[];
  color: string;
};

export type Chest = {
  projects: Project[];
  patterns: Pattern[];
  fabrics: Fabric[];
};
