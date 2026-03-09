import path from "path";
import fs from "fs";

export type Project = {
  id: string;
  title: string;
  description: string;
  url: string;
  order: number;
  /** URL de imagen de vista previa (solo https). Opcional. */
  previewImageUrl?: string;
};

const DATA_PATH = path.join(process.cwd(), "data", "projects.json");

function getDataPath(): string {
  return DATA_PATH;
}

export function getProjects(): Project[] {
  const filePath = getDataPath();
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, "utf-8");
  try {
    const data = JSON.parse(raw) as Project[];
    return data.sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

export function saveProjects(projects: Project[]): void {
  const filePath = getDataPath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(projects, null, 2), "utf-8");
}

export function addProject(project: Omit<Project, "id" | "order">): Project {
  const projects = getProjects();
  const maxOrder = projects.length ? Math.max(...projects.map((p) => p.order)) : 0;
  const id = String(Date.now());
  const newProject: Project = {
    ...project,
    id,
    order: maxOrder + 1,
  };
  projects.push(newProject);
  saveProjects(projects);
  return newProject;
}

function sanitizePreviewUrl(url: string | undefined): string | undefined {
  if (!url || !url.trim()) return undefined;
  const trimmed = url.trim();
  if (/^\/previews\/[a-zA-Z0-9_-]+\.(jpe?g|png|webp)$/i.test(trimmed)) return trimmed;
  if (/^https:\/\/[a-zA-Z0-9][-a-zA-Z0-9.]*/.test(trimmed)) return trimmed.slice(0, 2048);
  return undefined;
}

export function updateProject(id: string, updates: Partial<Project>): Project | null {
  const projects = getProjects();
  const i = projects.findIndex((p) => p.id === id);
  if (i === -1) return null;
  const next = { ...projects[i], ...updates };
  if (updates.previewImageUrl !== undefined) {
    next.previewImageUrl =
      updates.previewImageUrl === null || updates.previewImageUrl === ""
        ? undefined
        : sanitizePreviewUrl(String(updates.previewImageUrl)) ?? undefined;
  }
  projects[i] = next;
  saveProjects(projects);
  return projects[i];
}

export function deleteProject(id: string): boolean {
  const projects = getProjects().filter((p) => p.id !== id);
  if (projects.length === getProjects().length) return false;
  saveProjects(projects);
  return true;
}
