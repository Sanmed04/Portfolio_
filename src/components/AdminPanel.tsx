"use client";

import { useEffect, useState } from "react";

type Project = {
  id: string;
  title: string;
  description: string;
  url: string;
  order: number;
  previewImageUrl?: string;
};

export function AdminPanel() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: "",
    description: "",
    url: "",
    previewImageUrl: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    url: "",
    previewImageUrl: "",
  });
  const [intro, setIntro] = useState("");
  const [introSaving, setIntroSaving] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState<"add" | "edit" | null>(null);

  const load = () => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    fetch("/api/site")
      .then((r) => r.json())
      .then((data) => setIntro(typeof data.intro === "string" ? data.intro : ""))
      .catch(() => setIntro(""));
  }, []);

  const handleSaveIntro = async (e: React.FormEvent) => {
    e.preventDefault();
    setIntroSaving(true);
    const res = await fetch("/api/site", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ intro }),
    });
    setIntroSaving(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Error al guardar");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, string> = {
      title: form.title,
      description: form.description,
      url: form.url,
    };
    if (form.previewImageUrl.trim()) payload.previewImageUrl = form.previewImageUrl.trim();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setForm({ title: "", description: "", url: "", previewImageUrl: "" });
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Error al agregar");
    }
  };

  const handleUpdate = async (id: string) => {
    const payload: Record<string, string> = {
      title: editForm.title,
      description: editForm.description,
      url: editForm.url,
    };
    payload.previewImageUrl = editForm.previewImageUrl.trim() || "";
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditingId(null);
      load();
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.error || "Error al actualizar");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este proyecto?")) return;
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else alert("Error al eliminar");
  };

  const handleUploadPreview = async (file: File, target: "add" | "edit") => {
    setUploadingPreview(target);
    const fd = new FormData();
    fd.set("file", file);
    try {
      const res = await fetch("/api/upload-preview", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        if (target === "add") setForm((f) => ({ ...f, previewImageUrl: data.url }));
        else setEditForm((f) => ({ ...f, previewImageUrl: data.url }));
      } else {
        alert(data.error || "Error al subir la imagen");
      }
    } catch {
      alert("Error al subir la imagen");
    } finally {
      setUploadingPreview(null);
    }
  };

  if (loading) {
    return <p className="text-stone-500">Cargando proyectos...</p>;
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="text-lg font-medium text-stone-800 dark:text-stone-200 mb-4">
          Texto de presentación
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-2">
          Párrafo que se muestra arriba de los proyectos en la página principal.
        </p>
        <form onSubmit={handleSaveIntro} className="space-y-4 max-w-2xl">
          <textarea
            value={intro}
            onChange={(e) => setIntro(e.target.value)}
            rows={4}
            className="w-full px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 resize-y"
            placeholder="Describí en pocas líneas qué hacés..."
          />
          <button
            type="submit"
            disabled={introSaving}
            className="px-4 py-2 rounded-lg bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 font-medium hover:bg-stone-700 dark:hover:bg-stone-300 transition disabled:opacity-50"
          >
            {introSaving ? "Guardando…" : "Guardar texto"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-medium text-stone-800 dark:text-stone-200 mb-4">
          Agregar proyecto
        </h2>
        <form onSubmit={handleAdd} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">
              Título
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              maxLength={200}
              className="w-full px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
              placeholder="Ej: MailMonitor"
            />
          </div>
          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">
              Descripción (opcional)
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              maxLength={2000}
              className="w-full px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 resize-none"
              placeholder="Breve descripción del proyecto"
            />
          </div>
          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">
              URL (solo HTTPS)
            </label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              required
              className="w-full px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block text-sm text-stone-600 dark:text-stone-400 mb-1">
              Imagen de vista previa (opcional)
            </label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="text-sm text-stone-600 dark:text-stone-400 file:mr-2 file:rounded file:border-0 file:bg-stone-200 file:px-3 file:py-1.5 file:text-stone-800 dark:file:bg-stone-600 dark:file:text-stone-200"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadPreview(f, "add");
                    e.target.value = "";
                  }}
                  disabled={uploadingPreview === "add"}
                />
                {uploadingPreview === "add" && (
                  <span className="text-sm text-stone-500">Subiendo…</span>
                )}
              </div>
              <span className="text-xs text-stone-500 block">O pegar URL (HTTPS):</span>
              <input
                type="url"
                value={form.previewImageUrl}
                onChange={(e) => setForm((f) => ({ ...f, previewImageUrl: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100"
                placeholder="https://... o dejar vacío"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-stone-800 dark:bg-stone-200 text-white dark:text-stone-900 font-medium hover:bg-stone-700 dark:hover:bg-stone-300 transition"
          >
            Agregar
          </button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-medium text-stone-800 dark:text-stone-200 mb-4">
          Proyectos ({projects.length})
        </h2>
        <ul className="space-y-4">
          {projects.map((p) => (
            <li
              key={p.id}
              className="rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800/50 p-4"
            >
              {editingId === p.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                    maxLength={200}
                    className="w-full px-3 py-2 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                    placeholder="Título"
                  />
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm((f) => ({ ...f, description: e.target.value }))}
                    rows={2}
                    maxLength={2000}
                    className="w-full px-3 py-2 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm resize-none"
                    placeholder="Descripción"
                  />
                  <input
                    type="url"
                    value={editForm.url}
                    onChange={(e) => setEditForm((f) => ({ ...f, url: e.target.value }))}
                    className="w-full px-3 py-2 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                    placeholder="URL"
                  />
                  <div className="space-y-1">
                    <span className="text-xs text-stone-500">Vista previa: subir imagen o URL</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="text-sm text-stone-600 dark:text-stone-400 file:mr-2 file:rounded file:border-0 file:bg-stone-200 file:px-2 file:py-1 file:text-stone-800 dark:file:bg-stone-600 dark:file:text-stone-200"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadPreview(f, "edit");
                          e.target.value = "";
                        }}
                        disabled={uploadingPreview === "edit"}
                      />
                      {uploadingPreview === "edit" && (
                        <span className="text-xs text-stone-500">Subiendo…</span>
                      )}
                    </div>
                    <input
                      type="url"
                      value={editForm.previewImageUrl}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, previewImageUrl: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm"
                      placeholder="URL (HTTPS) o vacío"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdate(p.id)}
                      className="px-3 py-1.5 rounded bg-stone-700 dark:bg-stone-300 text-white dark:text-stone-900 text-sm"
                    >
                      Guardar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-3 py-1.5 rounded border border-stone-300 dark:border-stone-600 text-stone-700 dark:text-stone-300 text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-medium text-stone-900 dark:text-stone-100">
                        {p.title}
                      </h3>
                      {p.description && (
                        <p className="text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                          {p.description}
                        </p>
                      )}
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-stone-500 dark:text-stone-500 hover:underline truncate block mt-1"
                      >
                        {p.url}
                      </a>
                      {p.previewImageUrl && (
                        <span className="text-xs text-stone-400 block mt-1">
                          Vista previa: imagen configurada
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setEditForm({
                            title: p.title,
                            description: p.description,
                            url: p.url,
                            previewImageUrl: p.previewImageUrl || "",
                          });
                        }}
                        className="px-2 py-1 rounded border border-stone-300 dark:border-stone-600 text-stone-600 dark:text-stone-400 text-sm hover:bg-stone-100 dark:hover:bg-stone-700"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="px-2 py-1 rounded border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-sm hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
