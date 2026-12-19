import { useMemo, useState } from 'react';
import { BookOpen, Download, Search, Upload } from 'lucide-react';

const resources = [
  { title: 'Java Object-Oriented Programming Notes', type: 'Lecture notes', course: 'Java Programming', university: 'Bahir Dar University', downloads: 184, status: 'Reviewed' },
  { title: 'Introduction to Cybersecurity Labs', type: 'Lab guide', course: 'Cybersecurity', university: 'University of Gondar', downloads: 126, status: 'Reviewed' },
  { title: 'Database Systems Study Guide', type: 'Study guide', course: 'Database Systems', university: 'AASTU', downloads: 98, status: 'Reviewed' },
  { title: 'Machine Learning Fundamentals', type: 'Tutorial', course: 'Artificial Intelligence', university: 'Addis Ababa University', downloads: 211, status: 'Community' },
];

export function ResourcesPage() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => resources.filter((item) =>
    `${item.title} ${item.course} ${item.type}`.toLowerCase().includes(query.toLowerCase())
  ), [query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Smart Resource Library</h1>
          <p className="text-sm text-slate-500">Useful study materials shared across Ethiopian universities.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
          <Upload className="w-4 h-4" /> Share Resource
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search resources, courses, or topics..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <article key={item.title} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center"><BookOpen className="w-5 h-5" /></div>
              <div className="min-w-0 flex-1"><h2 className="font-semibold text-sm">{item.title}</h2><p className="text-xs text-slate-500 mt-1">{item.course} · {item.university}</p></div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{item.type}</span>
              <span className="flex items-center gap-1 text-slate-500"><Download className="w-3.5 h-3.5" /> {item.downloads}</span>
            </div>
            <div className="text-[11px] font-semibold text-teal-600">{item.status} resource</div>
          </article>
        ))}
      </div>
    </div>
  );
}
