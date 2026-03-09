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

function isAllowedPreviewUrl(url: string): boolean {
  if (typeof url !== "string" || !url.trim()) return false;
  const u = url.trim();
  return u.startsWith("https://") || (u.startsWith("/") && u.startsWith("/previews/"));
}

export function ProjectGrid() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        setProjects(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 rounded-xl bg-stone-100 dark:bg-stone-800/50 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!projects.length) {
    return (
      <p className="text-center text-stone-500 dark:text-stone-400 py-12">
        Aún no hay proyectos.
      </p>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {projects.map((p) => (
        <a
          key={p.id}
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800/50 overflow-hidden transition-all duration-200 hover:border-stone-300 dark:hover:border-stone-600 hover:shadow-lg hover:shadow-stone-200/50 dark:hover:shadow-stone-900/50 border-l-4 border-l-transparent hover:border-l-stone-400 dark:hover:border-l-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2 dark:focus:ring-offset-stone-900"
        >
          {p.previewImageUrl && isAllowedPreviewUrl(p.previewImageUrl) && (
            <div className="w-full aspect-video bg-stone-100 dark:bg-stone-800 flex items-center justify-center overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.previewImageUrl}
                alt=""
                className="w-full h-full object-contain"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
          <div className="p-6">
            <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100 mb-2">
              {p.title}
            </h2>
            {p.description && (
              <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
                {p.description}
              </p>
            )}
            <span className="mt-3 inline-block text-sm text-stone-500 dark:text-stone-500 truncate max-w-full">
              {p.url.replace(/^https?:\/\//, "")}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
