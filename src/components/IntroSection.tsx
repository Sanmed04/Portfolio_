"use client";

import { useEffect, useState } from "react";

export function IntroSection() {
  const [intro, setIntro] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/site")
      .then((r) => r.json())
      .then((data) => setIntro(typeof data.intro === "string" ? data.intro : ""))
      .catch(() => setIntro(""));
  }, []);

  if (intro === null) return null;
  if (!intro.trim()) return null;

  return (
    <div className="max-w-2xl mx-auto text-center mb-14">
      <p className="text-stone-600 dark:text-stone-400 text-lg leading-relaxed whitespace-pre-line">
        {intro}
      </p>
    </div>
  );
}
