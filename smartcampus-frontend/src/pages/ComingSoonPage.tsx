export function ComingSoonPage({ title, phase, description }: { title: string; phase: string; description: string }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
      <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300">
        {phase} Roadmap
      </span>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-sm text-slate-500 max-w-md mx-auto">{description}</p>
    </div>
  );
}
