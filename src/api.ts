import type { CanvasItem, Chest, Fabric, Pattern, Project } from "./types";

const apiBase = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    throw new Error(`Chest API ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function fetchChest() {
  return request<Chest>("/api/chest");
}

export function createFabric(fabric: Fabric) {
  return request<Fabric>("/api/fabrics", { method: "POST", body: JSON.stringify(fabric) });
}

export function saveFabric(fabric: Fabric) {
  return request<Fabric>(`/api/fabrics/${fabric.id}`, { method: "PUT", body: JSON.stringify(fabric) });
}

export function deleteFabric(id: string) {
  return request<void>(`/api/fabrics/${id}`, { method: "DELETE" });
}

export function createPattern(pattern: Pattern) {
  return request<Pattern>("/api/patterns", { method: "POST", body: JSON.stringify(pattern) });
}

export function savePattern(pattern: Pattern) {
  return request<Pattern>(`/api/patterns/${pattern.id}`, { method: "PUT", body: JSON.stringify(pattern) });
}

export function createProject(project: Project) {
  return request<Project>("/api/projects", { method: "POST", body: JSON.stringify(project) });
}

export function saveProject(project: Project) {
  return request<Project>(`/api/projects/${project.id}`, { method: "PUT", body: JSON.stringify(project) });
}

export function createCanvasItem(item: CanvasItem) {
  return request<CanvasItem>("/api/canvas", { method: "POST", body: JSON.stringify(item) });
}

export function saveCanvasItem(item: CanvasItem) {
  return request<CanvasItem>(`/api/canvas/${item.id}`, { method: "PUT", body: JSON.stringify(item) });
}

export function deleteCanvasItem(id: string) {
  return request<void>(`/api/canvas/${id}`, { method: "DELETE" });
}
