
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  MessageCircle,
  Send,
  RefreshCw,
  BookOpen,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

import { communityApi, feedApi } from '../api/services';
import { PostCard } from '../components/feed/PostCard';

export function CommunityDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();

  const [content, setContent] = useState('');
  const [postError, setPostError] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const {
    data: community,
    isLoading: isCommunityLoading,
    isError: isCommunityError,
    refetch: refetchCommunity,
  } = useQuery({
    queryKey: ['community', slug],
    queryFn: () => communityApi.getBySlug(slug!),
    enabled: Boolean(slug),
  });

  const {
    data: posts,
    isLoading: isPostsLoading,
    isError: isPostsError,
    refetch: refetchPosts,
  } = useQuery({
    queryKey: ['community-posts', community?.id],
    queryFn: () =>
      feedApi.list({
        communityId: community!.id,
        page: 0,
      }),
    enabled: Boolean(community?.id),
  });

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!community || !content.trim() || isPosting) return;

    setIsPosting(true);
    setPostError('');

    try {
      await feedApi.create({
        category: 'GENERAL_DISCUSSION',
        content: content.trim(),
        communityId: community.id,
      });

      setContent('');

      await queryClient.invalidateQueries({
        queryKey: ['community-posts', community.id],
      });
    } catch {
      setPostError(
        'Your post could not be published. Please try again.'
      );
    } finally {
      setIsPosting(false);
    }
  };

  if (isCommunityLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">
          Loading community...
        </p>
      </div>
    );
  }

  if (isCommunityError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900 dark:bg-slate-900">
        <AlertCircle className="mx-auto h-10 w-10 text-red-500" />

        <h2 className="mt-3 font-bold">
          Unable to load community
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Something went wrong while loading this community.
        </p>

        <button
          onClick={() => refetchCommunity()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="py-16 text-center">
        <Users className="mx-auto h-12 w-12 text-slate-400" />

        <h2 className="mt-4 text-lg font-bold">
          Community not found
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          This community may not exist or may no longer be available.
        </p>
      </div>
    );
  }

  const communityPosts = posts?.content ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Community Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

        <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white">
          <div className="flex items-center gap-2 text-blue-100">
            <Users size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">
              SmartCampus Community
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold">
            {community.name}
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
            {community.description}
          </p>
        </div>

        <div className="space-y-4 p-5">

          <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <MessageCircle size={16} />
              Community discussions
            </span>

            <span className="flex items-center gap-2">
              <BookOpen size={16} />
              Shared learning
            </span>
          </div>

          {community.rules && (
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <h3 className="flex items-center gap-2 text-sm font-bold text-blue-800 dark:text-blue-300">
                <BookOpen size={16} />
                Community Guidelines
              </h3>

              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {community.rules}
              </p>
            </div>
          )}

        </div>
      </section>

      {/* Post Composer */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={18} className="text-blue-600" />

          <h2 className="font-bold">
            Start a discussion
          </h2>
        </div>

        <form onSubmit={handlePost} className="space-y-3">

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={`What would you like to share with ${community.name}?`}
            rows={3}
            maxLength={2000}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:focus:ring-blue-900"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">

            <span className="text-xs text-slate-400">
              {content.length}/2000 characters
            </span>

            <button
              type="submit"
              disabled={!content.trim() || isPosting}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={15} />
              {isPosting ? 'Publishing...' : 'Publish post'}
            </button>

          </div>

          {postError && (
            <p className="text-sm text-red-500">
              {postError}
            </p>
          )}

        </form>
      </section>

      {/* Community Feed */}
      <section className="space-y-4">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">
              Community Discussions
            </h2>

            <p className="text-xs text-slate-500">
              Learn, ask questions, and share your experience.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {communityPosts.length} posts
          </span>
        </div>

        {isPostsLoading && (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading discussions...
          </div>
        )}

        {isPostsError && (
          <div className="rounded-xl border border-red-200 p-5 text-center dark:border-red-900">
            <p className="text-sm text-red-500">
              Unable to load community discussions.
            </p>

            <button
              onClick={() => refetchPosts()}
              className="mt-3 text-sm font-semibold text-blue-600"
            >
              Try again
            </button>
          </div>
        )}

        {!isPostsLoading && !isPostsError && communityPosts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-slate-700">
            <MessageCircle className="mx-auto h-10 w-10 text-slate-400" />

            <h3 className="mt-3 font-bold">
              Start the first discussion!
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Every great community begins with one conversation.
              Share a question, experience, or useful resource.
            </p>
          </div>
        )}

        {!isPostsLoading &&
          !isPostsError &&
          communityPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdated={() =>
                queryClient.invalidateQueries({
                  queryKey: ['community-posts', community.id],
                })
              }
            />
          ))}

      </section>
    </div>
  );
}
