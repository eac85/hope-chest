import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SAMPLE_CHEST } from "./data";
import { defaultDesign, withArtwork } from "./lib/fabric-design";
import { newId } from "./lib/format";
import type { CanvasItem, Chest, Fabric, Pattern, Project, Stage } from "./types";

const STORAGE_KEY = "hope-chest-v1";
const NEW_FABRIC_CLEANUP_KEY = "hope-chest-removed-new-fabrics";

type Store = Chest & {
  addProject: (
    name: string,
    details?: Partial<Pick<Project, "fabricId" | "patternId" | "yardsNeeded" | "stage">>,
  ) => Project;
  addFabric: (draft: Omit<Fabric, "id" | "svg">) => Fabric;
  addPattern: (name: string) => Pattern;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateFabric: (id: string, patch: Partial<Fabric>) => void;
  removeFabric: (id: string) => void;
  updatePattern: (id: string, patch: Partial<Pattern>) => void;
  moveProject: (id: string, stage: Stage) => void;
  addCanvasItem: (kind: CanvasItem["kind"], refId: string, x: number, y: number) => CanvasItem;
  moveCanvasItem: (id: string, x: number, y: number) => void;
  removeCanvasItem: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

function normalizeChest(chest: Chest): Chest {
  const fabrics = Array.isArray(chest.fabrics) ? chest.fabrics : SAMPLE_CHEST.fabrics;
  return {
    ...chest,
    fabrics: fabrics.map((fabric) => {
      if (fabric.design) return withArtwork(fabric);
      const sample = SAMPLE_CHEST.fabrics.find((item) => item.id === fabric.id);
      return withArtwork({
        ...fabric,
        design: sample?.design ?? defaultDesign(fabric.color),
      });
    }),
    projects: Array.isArray(chest.projects) ? chest.projects : SAMPLE_CHEST.projects,
    patterns: Array.isArray(chest.patterns) ? chest.patterns : SAMPLE_CHEST.patterns,
    canvas: Array.isArray(chest.canvas) ? chest.canvas : [],
  };
}

function dropUntitledFabrics(chest: Chest): Chest {
  const removed = new Set(
    chest.fabrics
      .filter((fabric) => fabric.name.trim().toLowerCase() === "new fabric")
      .map((fabric) => fabric.id),
  );
  if (removed.size === 0) return chest;
  return {
    ...chest,
    fabrics: chest.fabrics.filter((fabric) => !removed.has(fabric.id)),
    projects: chest.projects.map((project) =>
      project.fabricId && removed.has(project.fabricId) ? { ...project, fabricId: null } : project,
    ),
    canvas: chest.canvas.filter((item) => item.kind !== "fabric" || !removed.has(item.refId)),
  };
}

function loadChest(): Chest {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let chest = normalizeChest(raw ? (JSON.parse(raw) as Chest) : SAMPLE_CHEST);
    if (!localStorage.getItem(NEW_FABRIC_CLEANUP_KEY)) {
      chest = dropUntitledFabrics(chest);
      localStorage.setItem(NEW_FABRIC_CLEANUP_KEY, "1");
    }
    saveChest(chest);
    return chest;
  } catch {
    const chest = normalizeChest(SAMPLE_CHEST);
    saveChest(chest);
    return chest;
  }
}

function saveChest(chest: Chest) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(chest));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [chest, setChest] = useState<Chest>(loadChest);

  const store = useMemo<Store>(() => {
    const commit = (next: Chest) => {
      saveChest(next);
      setChest(next);
    };

    return {
      ...chest,
      addProject(name, details) {
        const project: Project = {
          id: newId(),
          name,
          fabricId: details?.fabricId ?? null,
          patternId: details?.patternId ?? null,
          yardsNeeded: details?.yardsNeeded ?? null,
          stage: details?.stage ?? "To do",
          nextStep: "",
          stuckReason: "",
        };
        commit({ ...chest, projects: [project, ...chest.projects] });
        return project;
      },
      addFabric(draft) {
        const fabric = withArtwork({
          ...draft,
          id: newId(),
          name: draft.name.trim(),
        });
        commit({ ...chest, fabrics: [fabric, ...chest.fabrics] });
        return fabric;
      },
      addPattern(name) {
        const pattern: Pattern = {
          id: newId(),
          name,
          kind: "woven",
          yardage: 2,
          widthIn: 45,
          fitNotes: "",
        };
        commit({ ...chest, patterns: [pattern, ...chest.patterns] });
        return pattern;
      },
      updateProject(id, patch) {
        commit({
          ...chest,
          projects: chest.projects.map((project) =>
            project.id === id ? { ...project, ...patch } : project,
          ),
        });
      },
      updateFabric(id, patch) {
        commit({
          ...chest,
          fabrics: chest.fabrics.map((fabric) =>
            fabric.id === id ? withArtwork({ ...fabric, ...patch }) : fabric,
          ),
        });
      },
      removeFabric(id) {
        commit({
          ...chest,
          fabrics: chest.fabrics.filter((fabric) => fabric.id !== id),
          projects: chest.projects.map((project) =>
            project.fabricId === id ? { ...project, fabricId: null } : project,
          ),
          canvas: chest.canvas.filter((item) => item.kind !== "fabric" || item.refId !== id),
        });
      },
      updatePattern(id, patch) {
        commit({
          ...chest,
          patterns: chest.patterns.map((pattern) =>
            pattern.id === id ? { ...pattern, ...patch } : pattern,
          ),
        });
      },
      moveProject(id, stage) {
        commit({
          ...chest,
          projects: chest.projects.map((project) =>
            project.id === id ? { ...project, stage } : project,
          ),
        });
      },
      addCanvasItem(kind, refId, x, y) {
        const item: CanvasItem = { id: newId(), kind, refId, x, y };
        commit({ ...chest, canvas: [...chest.canvas, item] });
        return item;
      },
      moveCanvasItem(id, x, y) {
        commit({
          ...chest,
          canvas: chest.canvas.map((item) => (item.id === id ? { ...item, x, y } : item)),
        });
      },
      removeCanvasItem(id) {
        commit({
          ...chest,
          canvas: chest.canvas.filter((item) => item.id !== id),
        });
      },
    };
  }, [chest]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store missing");
  return store;
}
