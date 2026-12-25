import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SAMPLE_CHEST } from "./data";
import { newId } from "./lib/format";
import type { Chest, Fabric, Pattern, Project, Stage } from "./types";

const STORAGE_KEY = "hope-chest-v1";

type Store = Chest & {
  addProject: (name: string) => Project;
  addFabric: (name: string) => Fabric;
  addPattern: (name: string) => Pattern;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateFabric: (id: string, patch: Partial<Fabric>) => void;
  updatePattern: (id: string, patch: Partial<Pattern>) => void;
  moveProject: (id: string, stage: Stage) => void;
};

const StoreContext = createContext<Store | null>(null);

function loadChest(): Chest {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAMPLE_CHEST;
    return JSON.parse(raw) as Chest;
  } catch {
    return SAMPLE_CHEST;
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
      addProject(name) {
        const project: Project = {
          id: newId(),
          name,
          fabricId: null,
          patternId: null,
          yardsNeeded: null,
          stage: "To do",
          nextStep: "",
          stuckReason: "",
        };
        commit({ ...chest, projects: [project, ...chest.projects] });
        return project;
      },
      addFabric(name) {
        const fabric: Fabric = {
          id: newId(),
          name,
          kind: "woven",
          widthIn: 45,
          pieces: [1],
          color: "#476170",
        };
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
            fabric.id === id ? { ...fabric, ...patch } : fabric,
          ),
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
    };
  }, [chest]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store missing");
  return store;
}
