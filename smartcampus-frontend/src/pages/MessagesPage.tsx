
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Send,
  MessageCircle,
  RefreshCw,
  AlertCircle,
  User,
} from 'lucide-react';

import { messagingApi } from '../api/services';
import { useAuth } from '../context/AuthContext';

export function MessagesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const activeConvId = searchParams.get('conv');

  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations
  const {
    data: conversations = [],
    isLoading: isConversationsLoading,
    isError: isConversationsError,
    refetch: refetchConversations,
  } = useQuery({
    queryKey: ['conversations'],
    queryFn: messagingApi.conversations,
    refetchInterval: 5000,
  });

  // Load messages for the selected conversation
  const {
    data: messagesPage,
    isLoading: isMessagesLoading,
    isError: isMessagesError,
    refetch: refetchMessages,
  } = useQuery({
    queryKey: ['messages', activeConvId],
    queryFn: () => messagingApi.messages(activeConvId!),
    enabled: Boolean(activeConvId),
    refetchInterval: 3000,
  });

  const messages = messagesPage?.content ?? [];

  // Mark conversation as read when selected or new messages arrive
  useEffect(() => {
    if (!activeConvId) return;

    messagingApi.markRead(activeConvId)
      .then(() => {
        queryClient.invalidateQueries({
          queryKey: ['conversations'],
        });
      })
      .catch(() => {
        // Reading messages should not interrupt the conversation UI.
      });
  }, [activeConvId, messages.length, queryClient]);

  // Scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages.length, activeConvId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    const message = text.trim();

    if (!activeConvId || !message || isSending) return;

    setIsSending(true);
    setSendError('');

    try {
      await messagingApi.send(activeConvId, message);

      setText('');

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['messages', activeConvId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['conversations'],
        }),
      ]);
    } catch {
      setSendError('Message could not be sent. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConvId
  );

  return (
    <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:grid-cols-3">

      {/* Conversation Sidebar */}
      <aside className="flex flex-col border-b border-slate-200 dark:border-slate-800 md:border-b-0 md:border-r">

        <div className="border-b border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold">
                Messages
              </h1>

              <p className="mt-1 text-xs text-slate-500">
                Connect and learn from one another.
              </p>
            </div>

            <MessageCircle className="h-5 w-5 text-blue-600" />
          </div>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">

          {isConversationsLoading && (
            <p className="p-4 text-center text-xs text-slate-500">
              Loading conversations...
            </p>
          )}

          {isConversationsError && (
            <div className="p-4 text-center">
              <AlertCircle className="mx-auto h-6 w-6 text-red-500" />

              <p className="mt-2 text-xs text-slate-500">
                Could not load conversations.
              </p>

              <button
                onClick={() => refetchConversations()}
                className="mt-3 text-xs font-semibold text-blue-600"
              >
                Try again
              </button>
            </div>
          )}

          {!isConversationsLoading &&
            !isConversationsError &&
            conversations.length === 0 && (
              <div className="p-5 text-center">
                <User className="mx-auto h-8 w-8 text-slate-400" />

                <p className="mt-3 text-sm font-semibold">
                  No conversations yet
                </p>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Connect with another student or mentor to start a conversation.
                </p>
              </div>
            )}

          {conversations.map((conversation) => {
            const active = activeConvId === conversation.id;

            return (
              <button
                key={conversation.id}
                onClick={() =>
                  setSearchParams({ conv: conversation.id })
                }
                className={`w-full rounded-xl p-3 text-left transition ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/50'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                    <User size={18} />
                  </div>

                  <div className="min-w-0 flex-1">

                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-sm font-semibold ${
                        active
                          ? 'text-blue-700 dark:text-blue-300'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {conversation.title || conversation.otherUserName}
                      </span>

                      {conversation.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {conversation.lastMessage || 'Start a conversation'}
                    </p>

                  </div>
                </div>
              </button>
            );
          })}

        </div>
      </aside>

      {/* Message Window */}
      <section className="flex min-h-[500px] flex-col md:col-span-2">

        {!activeConvId ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 dark:bg-blue-950">
              <MessageCircle className="h-8 w-8 text-blue-600" />
            </div>

            <h2 className="mt-4 text-lg font-bold">
              Your conversations start here
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
              Select a conversation to communicate with students,
              exchange knowledge, and build meaningful connections.
            </p>

          </div>
        ) : (
          <>
            {/* Conversation Header */}
            <div className="flex items-center gap-3 border-b border-slate-200 p-4 dark:border-slate-800">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                <User size={18} />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold">
                  {activeConversation?.title ||
                    activeConversation?.otherUserName ||
                    'Conversation'}
                </h2>

                <p className="text-xs text-slate-500">
                  SmartCampus messaging
                </p>
              </div>

            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">

              {isMessagesLoading && (
                <p className="py-10 text-center text-xs text-slate-500">
                  Loading messages...
                </p>
              )}

              {isMessagesError && (
                <div className="py-10 text-center">
                  <AlertCircle className="mx-auto h-7 w-7 text-red-500" />

                  <p className="mt-2 text-sm text-slate-500">
                    Could not load messages.
                  </p>

                  <button
                    onClick={() => refetchMessages()}
                    className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-blue-600"
                  >
                    <RefreshCw size={14} />
                    Try again
                  </button>
                </div>
              )}

              {!isMessagesLoading &&
                !isMessagesError &&
                messages.length === 0 && (
                  <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                    <MessageCircle className="h-9 w-9 text-slate-400" />

                    <p className="mt-3 text-sm font-semibold">
                      Start the conversation
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Send the first message.
                    </p>
                  </div>
                )}

              {!isMessagesError &&
                messages.map((message) => {
                  const mine = message.senderId === user?.id;

                  return (
                    <div
                      key={message.id}
                      className={`flex ${
                        mine ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                          mine
                            ? 'rounded-br-md bg-blue-600 text-white'
                            : 'rounded-bl-md bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  );
                })}

              <div ref={messagesEndRef} />

            </div>

            {/* Message Composer */}
            <form
              onSubmit={handleSend}
              className="border-t border-slate-200 p-3 dark:border-slate-800"
            >

              {sendError && (
                <p className="mb-2 text-xs text-red-500">
                  {sendError}
                </p>
              )}

              <div className="flex items-end gap-2">

                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Write a message... (Enter to send)"
                  rows={1}
                  maxLength={5000}
                  className="max-h-32 min-h-11 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
                />

                <button
                  type="submit"
                  disabled={!text.trim() || isSending || isMessagesError}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={17} />
                </button>

              </div>

              <p className="mt-2 text-right text-[10px] text-slate-400">
                {text.length}/5000
              </p>

            </form>
          </>
        )}

      </section>
    </div>
  );
}
