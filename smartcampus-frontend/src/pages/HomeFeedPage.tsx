
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { feedApi } from '../api/services';
import { PostCard } from '../components/feed/PostCard';
import { useI18n } from '../context/I18nContext';
import type { PostCategory } from '../types';

const CATEGORIES: PostCategory[] = [
  'ACADEMIC_QUESTION',
  'UNIVERSITY_LIFE',
  'PROGRAMMING',
  'CYBERSECURITY',
  'ARTIFICIAL_INTELLIGENCE',
  'CAREER',
  'INTERNSHIP',
  'SCHOLARSHIP',
  'STARTUP_IDEAS',
  'GENERAL_DISCUSSION',
];

const CATEGORY_DESCRIPTIONS: Record<PostCategory, string> = {
  ACADEMIC_QUESTION: 'Ask questions and get help with your courses.',
  UNIVERSITY_LIFE: 'Share campus experiences and university advice.',
  PROGRAMMING: 'Discuss coding, projects and software development.',
  CYBERSECURITY: 'Explore security, ethical hacking and networking.',
  ARTIFICIAL_INTELLIGENCE: 'Share AI projects, research and ideas.',
  CAREER: 'Discuss career paths, skills and professional growth.',
  INTERNSHIP: 'Discover and discuss internship opportunities.',
  SCHOLARSHIP: 'Share scholarship information and experiences.',
  STARTUP_IDEAS: 'Present ideas, find collaborators and innovate.',
  GENERAL_DISCUSSION: 'Talk about anything relevant to student life.',
};

const categoryLabel = (category: PostCategory) =>
  category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );

export function HomeFeedPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] = useState<
    PostCategory | undefined
  >(undefined);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] =
    useState<PostCategory>('ACADEMIC_QUESTION');

  const [posting, setPosting] = useState(false);
  const [publishError, setPublishError] = useState('');

  const {
    data: feed,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['feed', selectedCategory],
    queryFn: () =>
      feedApi.list({
        category: selectedCategory,
        page: 0,
      }),
  });

  const posts = feed?.content ?? [];

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanContent = content.trim();
    const cleanTitle = title.trim();

    if (!cleanContent || posting) return;

    setPosting(true);
    setPublishError('');

    try {
      await feedApi.create({
        category,
        title: cleanTitle || undefined,
        content: cleanContent,
      });

      setTitle('');
      setContent('');

      await queryClient.invalidateQueries({
        queryKey: ['feed'],
      });
    } catch {
      setPublishError(
        'We could not publish your post. Please check your connection and try again.'
      );
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* SmartCampus Welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 sm:p-8 text-white shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium mb-4">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            SmartCampus Community
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Learn Together. Grow Together.
          </h1>

          <p className="mt-3 text-sm sm:text-base text-blue-100 leading-relaxed">
            Connect with students, experienced seniors and graduates
            across Ethiopian universities. Ask questions, share knowledge
            and discover opportunities that move your future forward.
          </p>

          <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
            <span className="rounded-lg bg-white/15 px-3 py-2">
              Academic Support
            </span>
            <span className="rounded-lg bg-white/15 px-3 py-2">
              Student Connections
            </span>
            <span className="rounded-lg bg-white/15 px-3 py-2">
              Career Growth
            </span>
          </div>
        </div>

        <div className="absolute -right-12 -bottom-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute right-16 -top-20 h-48 w-48 rounded-full bg-white/5" />
      </section>

      {/* Community Feed Introduction */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Campus Community Feed
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Learn from others, share your experience and help your community.
          </p>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          One community. Universities across Ethiopia.
        </span>
      </section>

      {/* Create Post Composer */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm">

        <div className="flex items-start gap-3 mb-4">
          <div className="h-10 w-10 shrink-0 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold">
            SC
          </div>

          <div>
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              Share something with your campus community
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Ask a question, share knowledge, discuss ideas or opportunities.
            </p>
          </div>
        </div>

        <form onSubmit={handlePublish} className="space-y-3">

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
            placeholder="Give your discussion a title (optional)"
            aria-label="Post title"
            className="w-full text-sm font-medium px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <textarea
            required
            rows={4}
            maxLength={5000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind? Share a question, your experience, a project idea or something useful for other students..."
            aria-label="Post content"
            className="w-full resize-y text-sm px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex justify-end text-xs text-slate-400">
            {content.length}/5000 characters
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">

            <div className="flex-1">
              <label
                htmlFor="post-category"
                className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Discussion category
              </label>

              <select
                id="post-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as PostCategory)
                }
                className="w-full sm:w-auto max-w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-400 mt-1">
                {CATEGORY_DESCRIPTIONS[category]}
              </p>
            </div>

            <button
              type="submit"
              disabled={posting || !content.trim()}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {posting ? 'Publishing...' : t('publish')}
            </button>
          </div>

          {publishError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-3 text-sm"
            >
              {publishError}
            </div>
          )}

        </form>
      </section>

      {/* Category Filter */}
      <section className="space-y-3">

        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            Explore Discussions
          </h3>

          <span className="text-xs text-slate-400">
            {selectedCategory
              ? categoryLabel(selectedCategory)
              : 'All topics'}
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">

          <button
            type="button"
            onClick={() => setSelectedCategory(undefined)}
            aria-pressed={!selectedCategory}
            className={`shrink-0 text-xs px-4 py-2 rounded-full font-semibold transition ${
              !selectedCategory
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400'
            }`}
          >
            All Discussions
          </button>

          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setSelectedCategory(c)}
              aria-pressed={selectedCategory === c}
              className={`shrink-0 text-xs px-4 py-2 rounded-full font-medium transition ${
                selectedCategory === c
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400'
              }`}
            >
              {categoryLabel(c)}
            </button>
          ))}

        </div>
      </section>

      {/* Feed Results */}
      <section className="space-y-4">

        {isLoading ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <div className="mx-auto h-8 w-8 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
            <p className="mt-4 text-sm text-slate-500">
              Loading your campus community...
            </p>
          </div>

        ) : isError ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Unable to load discussions
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Something went wrong while connecting to the campus feed.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Try again
            </button>
          </div>

        ) : posts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 sm:p-12 text-center">

            <div className="mx-auto h-14 w-14 rounded-2xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 text-2xl">
              ?
            </div>

            <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
              Start the conversation!
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {selectedCategory
                ? `There are no ${categoryLabel(selectedCategory).toLowerCase()} discussions yet. Be the first to share something useful.`
                : 'Your campus community is waiting for its first discussion. Ask a question, share knowledge or introduce an idea.'}
            </p>

          </div>

        ) : (
          <>
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {posts.length} {posts.length === 1 ? 'discussion' : 'discussions'} on this page
              </p>
            </div>

            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={() =>
                  queryClient.invalidateQueries({
                    queryKey: ['feed'],
                  })
                }
              />
            ))}
          </>
        )}

      </section>

      {/* Community Values */}
      <section className="rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/70 dark:bg-blue-950/20 p-4">
        <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300">
          Our Community Values
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-blue-800/80 dark:text-blue-300/70">
          Respect every student. Share reliable information. Support
          beginners. Learn from experienced people. Build connections
          that create opportunities for everyone.
        </p>
      </section>

    </div>
  );
}
