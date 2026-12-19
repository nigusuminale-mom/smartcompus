
import { useMemo, useState } from 'react';
import {
  Search,
  Users,
  Plus,
  X,
  Code2,
  Sparkles,
  FolderKanban,
  ArrowUpRight,
  Filter,
} from 'lucide-react';

type ProjectStatus = 'Recruiting' | 'In discussion';

type Project = {
  id: string;
  title: string;
  summary: string;
  roles: string[];
  members: number;
  status: ProjectStatus;
  category: string;
};

const initialProjects: Project[] = [
  {
    id: '1',
    title: 'Student Mentorship Web App',
    summary:
      'A platform for peer tutoring, mentor scheduling, and study groups.',
    roles: ['Frontend', 'Backend', 'UI/UX'],
    members: 4,
    status: 'Recruiting',
    category: 'Web Development',
  },
  {
    id: '2',
    title: 'Amharic AI Study Assistant',
    summary:
      'Build an AI assistant that helps students understand university materials in Amharic.',
    roles: ['AI/ML', 'Backend', 'Data'],
    members: 3,
    status: 'Recruiting',
    category: 'Artificial Intelligence',
  },
  {
    id: '3',
    title: 'Campus Waste Management System',
    summary:
      'IoT and mobile solution for improving waste collection around university campuses.',
    roles: ['Mobile', 'IoT', 'Backend'],
    members: 5,
    status: 'Recruiting',
    category: 'IoT',
  },
  {
    id: '4',
    title: 'Cybersecurity Awareness Platform',
    summary:
      'Interactive lessons and practical challenges for beginner cybersecurity students.',
    roles: ['Frontend', 'Security', 'Content'],
    members: 2,
    status: 'In discussion',
    category: 'Cybersecurity',
  },
];

const categories = [
  'All',
  'Web Development',
  'Artificial Intelligence',
  'Cybersecurity',
  'Mobile Development',
  'IoT',
  'Other',
];

export function ProjectsPage() {
  const [projects, setProjects] = useState(initialProjects);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const [showCreate, setShowCreate] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [projectCategory, setProjectCategory] =
    useState('Web Development');
  const [roles, setRoles] = useState('');

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const matchesQuery = [
        project.title,
        project.summary,
        project.category,
        ...project.roles,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchesCategory =
        category === 'All' || project.category === category;

      return matchesQuery && matchesCategory;
    });
  }, [projects, query, category]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !summary.trim()) return;

    const newProject: Project = {
      id: crypto.randomUUID(),
      title: title.trim(),
      summary: summary.trim(),
      category: projectCategory,
      roles: roles
        .split(',')
        .map((role) => role.trim())
        .filter(Boolean),
      members: 1,
      status: 'Recruiting',
    };

    setProjects((current) => [newProject, ...current]);

    setTitle('');
    setSummary('');
    setRoles('');
    setShowCreate(false);
    setCategory('All');
    setQuery('');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Header */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <div className="flex items-center gap-2 text-blue-100">
              <FolderKanban size={18} />
              <span className="text-xs font-semibold uppercase tracking-wider">
                SmartCampus Innovation
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold">
              Build Something Together
            </h1>

            <p className="mt-2 max-w-xl text-sm text-blue-100">
              Discover student projects, find talented teammates,
              share your skills, and turn ideas into reality.
            </p>
          </div>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
          >
            <Plus size={17} />
            Create Project
          </button>

        </div>
      </section>

      {/* Project statistics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <FolderKanban className="text-blue-600" size={20} />
          <p className="mt-2 text-2xl font-bold">{projects.length}</p>
          <p className="text-xs text-slate-500">Projects</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <Users className="text-teal-600" size={20} />
          <p className="mt-2 text-2xl font-bold">
            {projects.reduce((sum, p) => sum + p.members, 0)}
          </p>
          <p className="text-xs text-slate-500">Project members</p>
        </div>

        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:col-span-1">
          <Sparkles className="text-amber-500" size={20} />
          <p className="mt-2 text-2xl font-bold">
            {projects.filter((p) => p.status === 'Recruiting').length}
          </p>
          <p className="text-xs text-slate-500">Recruiting projects</p>
        </div>
      </div>

      {/* Search */}
      <section className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, technologies, or skills..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter size={15} className="text-slate-400" />

          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === item
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {/* Project Cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Explore Projects</h2>
          <span className="text-xs text-slate-500">
            {filtered.length} found
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center dark:border-slate-700">
            <Search className="mx-auto h-9 w-9 text-slate-400" />
            <h3 className="mt-3 font-bold">No projects found</h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another search or create a new project.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {filtered.map((project) => (
              <article
                key={project.id}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                      {project.category}
                    </span>

                    <h3 className="mt-1 font-bold">
                      {project.title}
                    </h3>
                  </div>

                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    project.status === 'Recruiting'
                      ? 'bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
                      : 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  }`}>
                    {project.status}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-slate-500">
                  {project.summary}
                </p>

                <div className="flex flex-wrap gap-2">
                  {project.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {role}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users size={15} />
                    {project.members} members
                  </span>

                  <button
                    onClick={() => setSelectedProject(project)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
                  >
                    View Project
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      {/* Create Project Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Create a Project</h2>

              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <input
              required
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project title"
              className="w-full rounded-xl border border-slate-200 bg-transparent p-3 text-sm dark:border-slate-700"
            />

            <textarea
              required
              maxLength={1000}
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe your project and what you want to achieve..."
              className="w-full rounded-xl border border-slate-200 bg-transparent p-3 text-sm dark:border-slate-700"
            />

            <select
              value={projectCategory}
              onChange={(e) => setProjectCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              {categories.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <input
              value={roles}
              onChange={(e) => setRoles(e.target.value)}
              placeholder="Required skills (comma separated)"
              className="w-full rounded-xl border border-slate-200 bg-transparent p-3 text-sm dark:border-slate-700"
            />

            <p className="text-xs text-slate-500">
              Demo mode: projects created here are stored only in the current page session.
            </p>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              Create Project
            </button>
          </form>
        </div>
      )}

      {/* Project Details */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-blue-600">
                  {selectedProject.category}
                </span>

                <h2 className="mt-1 text-lg font-bold">
                  {selectedProject.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedProject.summary}
            </p>

            <div>
              <h3 className="mb-2 text-sm font-bold">Required skills</h3>
              <div className="flex flex-wrap gap-2">
                {selectedProject.roles.map((role) => (
                  <span key={role} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs dark:bg-slate-800">
                    {role}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users size={16} />
              {selectedProject.members} members
            </div>

            <p className="text-xs text-slate-400">
              Project participation and recruitment will be connected to the backend in a later development phase.
            </p>

          </div>
        </div>
      )}

    </div>
  );
}
