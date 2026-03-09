import { ProjectGrid } from "@/components/ProjectGrid";
import { IntroSection } from "@/components/IntroSection";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-stone-200 dark:border-stone-700 bg-white/80 dark:bg-stone-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <span className="text-lg font-medium text-stone-800 dark:text-stone-200">
            Portfolio
          </span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <IntroSection />
        <ProjectGrid />
      </div>
    </main>
  );
}
