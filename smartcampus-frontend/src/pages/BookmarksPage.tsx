import { useQuery, useQueryClient } from '@tanstack/react-query';
import { feedApi } from '../api/services';
import { PostCard } from '../components/feed/PostCard';

export function BookmarksPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['bookmarks'],
    queryFn: () => feedApi.bookmarks(0),
  });

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">Saved Posts</h1>
      {data?.content.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          You have not bookmarked any posts yet.
        </div>
      ) : (
        data?.content.map((p) => (
          <PostCard
            key={p.id}
            post={p}
            onUpdated={() => queryClient.invalidateQueries({ queryKey: ['bookmarks'] })}
          />
        ))
      )}
    </div>
  );
}
