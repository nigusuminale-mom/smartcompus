
import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ExternalLink,
  MapPin,
  Search,
  X,
  GraduationCap,
  BriefcaseBusiness,
  Trophy,
  BookOpen,
  Filter,
  Clock,
} from 'lucide-react';

type Opportunity = {
  title: string;
  organization: string;
  type: string;
  location: string;
  deadline: string;
  status: string;
  description: string;
};

const opportunities: Opportunity[] = [
  {
    title: 'Software Engineering Intern',
    organization: 'Ethio Tech Labs',
    type: 'Internship',
    location: 'Addis Ababa · Hybrid',
    deadline: '2027-01-30',
    status: 'Sample',
    description:
      'An example software engineering internship opportunity for students interested in practical software development experience.',
  },
  {
    title: 'African Women in Tech Scholarship',
    organization: 'AWE Foundation',
    type: 'Scholarship',
    location: 'Online',
    deadline: '2027-02-15',
    status: 'Sample',
    description:
      'An example scholarship listing for students interested in technology education and professional development.',
  },
  {
    title: 'National Innovation Hackathon',
    organization: 'Ministry of Innovation',
    type: 'Hackathon',
    location: 'Bahir Dar',
    deadline: '2027-02-05',
    status: 'Sample',
    description:
      'An example innovation competition where students can develop ideas, collaborate, and demonstrate their technical skills.',
  },
  {
    title: 'Cloud Engineering Training Program',
    organization: 'Ethiopia Cloud Community',
    type: 'Training',
    location: 'Remote',
    deadline: '2027-02-20',
    status: 'Sample',
    description:
      'An example cloud engineering training listing for students interested in cloud technologies.',
  },
];

const types = [
  'All',
  'Internship',
  'Scholarship',
  'Hackathon',
  'Training',
  'Competition',
  'Job',
  'Research',
];

function getDaysRemaining(deadline: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(`${deadline}T00:00:00`);
  return Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function formatDeadline(deadline: string) {
  return new Date(`${deadline}T00:00:00`).toLocaleDateString(
    undefined,
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }
  );
}

export function OpportunitiesPage() {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<Opportunity | null>(null);

  const filtered = useMemo(() => {
    return opportunities.filter((item) => {
      const matchesSearch = [
        item.title,
        item.organization,
        item.type,
        item.location,
        item.description,
      ]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase());

      const matchesType =
        selectedType === 'All' || item.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [query, selectedType]);

  const activeCount = opportunities.filter(
    (item) => getDaysRemaining(item.deadline) >= 0
  ).length;

  const categoryIcon = (type: string) => {
    switch (type) {
      case 'Internship':
      case 'Job':
        return <BriefcaseBusiness size={18} />;
      case 'Scholarship':
        return <GraduationCap size={18} />;
      case 'Hackathon':
      case 'Competition':
        return <Trophy size={18} />;
      default:
        return <BookOpen size={18} />;
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">

      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-100">
              SmartCampus Career & Growth
            </span>

            <h1 className="mt-3 text-2xl font-bold">
              Opportunity Hub
            </h1>

            <p className="mt-2 max-w-xl text-sm text-blue-100">
              Discover opportunities, develop your skills,
              and take the next step in your academic and professional journey.
            </p>
          </div>

          <div className="rounded-xl bg-white/10 p-4">
            <GraduationCap size={30} />
            <p className="mt-2 text-xs font-semibold">
              Grow beyond campus
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <BriefcaseBusiness size={20} className="text-blue-600" />
          <p className="mt-2 text-2xl font-bold">
            {opportunities.length}
          </p>
          <p className="text-xs text-slate-500">
            Listed opportunities
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <Clock size={20} className="text-teal-600" />
          <p className="mt-2 text-2xl font-bold">
            {activeCount}
          </p>
          <p className="text-xs text-slate-500">
            Before deadline
          </p>
        </div>
      </div>

      {/* Search */}
      <section className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search internships, scholarships, organizations..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <Filter size={15} className="text-slate-400" />

          {types.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedType === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </section>

      {/* Opportunities */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            Explore Opportunities
          </h2>

          <span className="text-xs text-slate-500">
            {filtered.length} results
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center dark:border-slate-700">
            <Search className="mx-auto h-9 w-9 text-slate-400" />

            <h3 className="mt-3 font-bold">
              No opportunities found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another keyword or select a different category.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const days = getDaysRemaining(item.deadline);
            const expired = days < 0;

            return (
              <article
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {categoryIcon(item.type)}
                        {item.type}
                      </span>

                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Demo listing
                      </span>

                      {expired && (
                        <span className="text-[11px] font-semibold text-red-500">
                          Expired
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.organization}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {item.location}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        Deadline: {formatDeadline(item.deadline)}
                      </span>
                    </div>

                    {!expired && (
                      <p className={`text-xs font-semibold ${
                        days <= 7 ? 'text-amber-600' : 'text-teal-600'
                      }`}>
                        {days === 0
                          ? 'Deadline is today'
                          : `${days} days remaining`}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedOpportunity(item)}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-700"
                  >
                    View Details
                    <ExternalLink size={14} />
                  </button>

                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Details Modal */}
      {selectedOpportunity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg space-y-5 rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">

            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-blue-600">
                  {selectedOpportunity.type}
                </span>

                <h2 className="mt-1 text-lg font-bold">
                  {selectedOpportunity.title}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedOpportunity.organization}
                </p>
              </div>

              <button
                onClick={() => setSelectedOpportunity(null)}
                aria-label="Close details"
                className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedOpportunity.description}
            </p>

            <div className="space-y-3 text-sm text-slate-500">
              <p className="flex items-center gap-2">
                <MapPin size={16} />
                {selectedOpportunity.location}
              </p>

              <p className="flex items-center gap-2">
                <CalendarDays size={16} />
                Deadline: {formatDeadline(selectedOpportunity.deadline)}
              </p>
            </div>

            <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              This is demonstration information, not a verified
              application announcement. Confirm the opportunity
              directly with the organization before applying.
            </p>

          </div>
        </div>
      )}

    </div>
  );
}
