import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Bookmark, Flag, Send } from 'lucide-react';
import { feedApi } from '../../api/services';
import type { Post, PostComment } from '../../types';

interface PostCardProps {
  post: Post;
  onUpdated: () => void;
}

export function PostCard({ post, onUpdated }: PostCardProps) {
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);

  const toggleComments = async () => {
    if (!showComments) {
      setLoadingComments(true);
      try {
        setComments(await feedApi.comments(post.id));
      } finally {
        setLoadingComments(false);
      }
    }
    setShowComments(!showComments);
  };

  const handleReact = async () => {
    await feedApi.react(post.id);
    onUpdated();
  };

  const handleBookmark = async () => {
    await feedApi.bookmark(post.id);
    onUpdated();
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const created = await feedApi.addComment(post.id, commentText.trim());
    setComments((prev) => [...prev, created]);
    setCommentText('');
    onUpdated();
  };

  const handleReport = async () => {
    const reason = window.prompt('Reason for reporting this post:');
    if (!reason) return;
    await feedApi.report({ targetType: 'POST', targetId: post.id, reason });
    alert('Thank you. Our moderation team will review this report.');
  };

  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="cursor-pointer" onClick={() => navigate(`/profile/${post.authorId}`)}>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
              {post.authorName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4 className="text-sm font-semibold hover:text-blue-600">{post.authorName}</h4>
              <p className="text-xs text-slate-500">
                {[post.authorUniversity, post.authorDepartment, post.authorAcademicYear ? `Year ${post.authorAcademicYear}` : null]
                  .filter(Boolean)
                  .join(' · ') || 'SmartCampus Member'}
              </p>
            </div>
          </div>
        </div>

        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
          {post.category.replace(/_/g, ' ')}
        </span>
      </div>

      {post.communityName && (
        <div className="text-xs text-teal-600 dark:text-teal-400 font-medium">
          in {post.communityName}
        </div>
      )}

      {post.title && <h3 className="font-semibold text-base">{post.title}</h3>}
      <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">{post.content}</p>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <button
            onClick={handleReact}
            className={`flex items-center gap-1.5 hover:text-blue-600 ${post.likedByMe ? 'text-blue-600 font-semibold' : ''}`}
          >
            <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-blue-600' : ''}`} />
            {post.reactionCount}
          </button>

          <button onClick={toggleComments} className="flex items-center gap-1.5 hover:text-blue-600">
            <MessageCircle className="w-4 h-4" />
            {post.commentCount}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleBookmark}
            className={`hover:text-teal-600 ${post.savedByMe ? 'text-teal-600' : ''}`}
            title="Save post"
          >
            <Bookmark className={`w-4 h-4 ${post.savedByMe ? 'fill-teal-600' : ''}`} />
          </button>
          <button onClick={handleReport} className="hover:text-red-500" title="Report post">
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showComments && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          {loadingComments ? (
            <p className="text-xs text-slate-400">Loading comments...</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">{c.authorName}: </span>
                <span className="text-slate-600 dark:text-slate-300">{c.content}</span>
              </div>
            ))
          )}
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a helpful reply..."
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
