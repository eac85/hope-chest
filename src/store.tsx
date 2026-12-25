import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createCanvasItem,
  createFabric,
  createPattern,
  createProject,
  deleteCanvasItem,
  deleteFabric,
  fetchChest,
  saveCanvasItem,
  saveFabric,
  savePattern,
  saveProject,
} from "./api";
import { defaultDesign, withArtwork } from "./lib/fabric-design";
import { newId } from "./lib/format";
import type { CanvasItem, Chest, Fabric, Pattern, Project, Stage } from "./types";

type Store = Chest & {
  addProject: (
    name: string,
    details?: Partial<Pick<Project, "fabricId" | "patternId" | "yardsNeeded" | "stage">>,
  ) => Promise<Project>;
  addFabric: (draft: Omit<Fabric, "id" | "svg">) => Promise<Fabric>;
  addPattern: (name: string) => Promise<Pattern>;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateFabric: (id: string, patch: Partial<Fabric>) => void;
  removeFabric: (id: string) => void;
  updatePattern: (id: string, patch: Partial<Pattern>) => void;
  moveProject: (id: string, stage: Stage) => void;
  addCanvasItem: (kind: CanvasItem["kind"], refId: string, x: number, y: number) => Promise<CanvasItem>;
  moveCanvasItem: (id: string, x: number, y: number) => void;
  removeCanvasItem: (id: string) => void;
};

const StoreContext = createContext<Store | null>(null);

const EMPTY_CHEST: Chest = { projects: [], patterns: [], fabrics: [], canvas: [] };

function normalizeChest(chest: Chest): Chest {
  return {
    projects: Array.isArray(chest.projects) ? chest.projects : [],
    patterns: Array.isArray(chest.patterns) ? chest.patterns : [],
    fabrics: (Array.isArray(chest.fabrics) ? chest.fabrics : []).map((fabric) =>
      withArtwork({
        ...fabric,
        design: fabric.design ?? defaultDesign(fabric.color),
      }),
    ),
    canvas: Array.isArray(chest.canvas) ? chest.canvas : [],
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [chest, setChest] = useState<Chest>(EMPTY_CHEST);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchChest()
      .then((next) => {
        if (cancelled) return;
        setChest(normalizeChest(next));
        setReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError("Could not open the chest. Start the API, then refresh.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const store = useMemo<Store>(() => {
    const commit = (next: Chest) => setChest(next);

    const persist = (work: Promise<unknown>) => {
      work.then(() => setSaveError("")).catch(() => {
        setSaveError("Could not save that change.");
      });
    };

    return {
      ...chest,
      async addProject(name, details) {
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
        try {
          await createProject(project);
          setSaveError("");
          return project;
        } catch (error) {
          commit(chest);
          setSaveError("Could not save that change.");
          throw error;
        }
      },
      async addFabric(draft) {
        const fabric = withArtwork({
          ...draft,
          id: newId(),
          name: draft.name.trim(),
        });
        commit({ ...chest, fabrics: [fabric, ...chest.fabrics] });
        try {
          await createFabric(fabric);
          setSaveError("");
          return fabric;
        } catch (error) {
          commit(chest);
          setSaveError("Could not save that change.");
          throw error;
        }
      },
      async addPattern(name) {
        const pattern: Pattern = {
          id: newId(),
          name,
          kind: "woven",
          yardage: 2,
          widthIn: 45,
          fitNotes: "",
        };
        commit({ ...chest, patterns: [pattern, ...chest.patterns] });
        try {
          await createPattern(pattern);
          setSaveError("");
          return pattern;
        } catch (error) {
          commit(chest);
          setSaveError("Could not save that change.");
          throw error;
        }
      },
      updateProject(id, patch) {
        const projects = chest.projects.map((project) =>
          project.id === id ? { ...project, ...patch } : project,
        );
        const project = projects.find((item) => item.id === id);
        commit({ ...chest, projects });
        if (project) persist(saveProject(project));
      },
      updateFabric(id, patch) {
        const fabrics = chest.fabrics.map((fabric) =>
          fabric.id === id ? withArtwork({ ...fabric, ...patch }) : fabric,
        );
        const fabric = fabrics.find((item) => item.id === id);
        commit({ ...chest, fabrics });
        if (fabric) persist(saveFabric(fabric));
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
        persist(deleteFabric(id));
      },
      updatePattern(id, patch) {
        const patterns = chest.patterns.map((pattern) =>
          pattern.id === id ? { ...pattern, ...patch } : pattern,
        );
        const pattern = patterns.find((item) => item.id === id);
        commit({ ...chest, patterns });
        if (pattern) persist(savePattern(pattern));
      },
      moveProject(id, stage) {
        const projects = chest.projects.map((project) =>
          project.id === id ? { ...project, stage } : project,
        );
        const project = projects.find((item) => item.id === id);
        commit({ ...chest, projects });
        if (project) persist(saveProject(project));
      },
      async addCanvasItem(kind, refId, x, y) {
        const item: CanvasItem = { id: newId(), kind, refId, x, y };
        commit({ ...chest, canvas: [...chest.canvas, item] });
        try {
          await createCanvasItem(item);
          setSaveError("");
          return item;
        } catch (error) {
          commit(chest);
          setSaveError("Could not save that change.");
          throw error;
        }
      },
      moveCanvasItem(id, x, y) {
        const canvas = chest.canvas.map((item) => (item.id === id ? { ...item, x, y } : item));
        const item = canvas.find((entry) => entry.id === id);
        commit({ ...chest, canvas });
        if (item) persist(saveCanvasItem(item));
      },
      removeCanvasItem(id) {
        commit({
          ...chest,
          canvas: chest.canvas.filter((item) => item.id !== id),
        });
        persist(deleteCanvasItem(id));
      },
    };
  }, [chest]);

  if (loadError) return <p className="empty chest-api-status">{loadError}</p>;
  if (!ready) return <p className="empty chest-api-status">Opening the chest…</p>;

  return (
    <StoreContext.Provider value={store}>
      {saveError ? <p className="chest-api-status">{saveError}</p> : null}
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("Store missing");
  return store;
}
