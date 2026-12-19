
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  UserPlus,
  Check,
  X,
  MessageSquare,
  Sparkles,
  Search,
  GraduationCap,
  Users,
  BriefcaseBusiness,
  RefreshCw,
  Handshake,
  ArrowUpRight,
} from 'lucide-react';

import {
  academicApi,
  messagingApi,
  networkApi,
  profileApi,
} from '../api/services';

import type { StudentProfile } from '../types';

type StudentCardProps = {
  student: StudentProfile;
  onConnect: (userId: string) => void;
  onMessage: (userId: string) => void;
  busy: boolean;
};

function StudentCard({
  student,
  onConnect,
  onMessage,
  busy,
}: StudentCardProps) {
  const navigate = useNavigate();

  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-blue-300 dark:hover:border-blue-800 transition">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

        {/* Student information */}
        <div className="flex items-start gap-3 min-w-0 flex-1">

          <div className="h-12 w-12 shrink-0 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
            {student.fullName
              .split(' ')
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/profile/${student.userId}`)}
                className="font-bold text-sm text-slate-900 dark:text-white hover:text-blue-600 text-left"
              >
                {student.fullName}
              </button>

              {student.mentoringAvailable && (
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300 font-semibold">
                  <GraduationCap className="w-3 h-3" />
                  Mentor Available
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {student.universityShortCode || 'Ethiopia'}
              {' · '}
              {student.departmentName || 'Department not specified'}
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Academic Year: {student.academicYear || 'Not specified'}
            </p>

            {student.matchReason && (
              <div className="mt-2 inline-flex items-center gap-1 text-xs text-teal-700 dark:text-teal-400">
                <Sparkles className="w-3 h-3" />
                {student.matchReason}
              </div>
            )}

            {student.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {student.skills.slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Actions */}
        <div className="flex sm:flex-col gap-2 shrink-0">

          <button
            type="button"
            disabled={busy}
            onClick={() => onConnect(student.userId)}
            className="flex-1 sm:flex-none inline-flex justify-center items-center gap-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Connect
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => onMessage(student.userId)}
            className="flex-1 sm:flex-none inline-flex justify-center items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium disabled:opacity-50 transition"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Message
          </button>

        </div>
      </div>
    </article>
  );
}

export function NetworkPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [universityId, setUniversityId] = useState('');
  const [minYear, setMinYear] = useState('');
  const [mentoringOnly, setMentoringOnly] = useState(false);
  const [q, setQ] = useState('');

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Universities
  const {
    data: universities = [],
    isLoading: universitiesLoading,
  } = useQuery({
    queryKey: ['universities'],
    queryFn: academicApi.universities,
  });

  // Recommended students
  const {
    data: recommended = [],
    isLoading: recommendedLoading,
    isError: recommendedError,
  } = useQuery({
    queryKey: ['discover-full'],
    queryFn: () => profileApi.discover(12),
  });

  // Student search
  const {
    data: searchResults,
    isLoading: searchLoading,
    isError: searchError,
  } = useQuery({
    queryKey: [
      'profile-search',
      universityId,
      minYear,
      mentoringOnly,
      q,
    ],
    queryFn: () =>
      profileApi.search({
        universityId: universityId || undefined,
        minYear: minYear ? Number(minYear) : undefined,
        mentoringOnly,
        q: q.trim() || undefined,
      }),
  });

  // Incoming requests
  const {
    data: pending = [],
    isLoading: pendingLoading,
  } = useQuery({
    queryKey: ['connections-pending'],
    queryFn: networkApi.pending,
  });

  // Accepted connections
  const {
    data: connections = [],
    isLoading: connectionsLoading,
  } = useQuery({
    queryKey: ['connections'],
    queryFn: networkApi.connections,
  });

  // Remove recommended students from search results
  const filteredSearchResults = useMemo(() => {
    const results = searchResults?.content ?? [];
    const recommendedIds = new Set(
      recommended.map((student) => student.userId)
    );

    return results.filter(
      (student) => !recommendedIds.has(student.userId)
    );
  }, [searchResults, recommended]);

  const invalidateConnections = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['connections'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['connections-pending'],
      }),
    ]);
  };

  // Send connection request
  const handleConnect = async (userId: string) => {
    if (busyAction) return;

    setBusyAction(userId);
    setFeedback(null);

    try {
      await networkApi.request(userId);

      setFeedback({
        type: 'success',
        message: 'Connection request sent successfully!',
      });

      await invalidateConnections();
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })
          .response?.data?.message ||
        'Could not send connection request. Please try again.';

      setFeedback({
        type: 'error',
        message,
      });
    } finally {
      setBusyAction(null);
    }
  };

  // Accept request
  const handleAccept = async (connectionId: string) => {
    if (busyAction) return;

    setBusyAction(connectionId);
    setFeedback(null);

    try {
      await networkApi.accept(connectionId);

      setFeedback({
        type: 'success',
        message: 'Connection request accepted!',
      });

      await invalidateConnections();
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not accept the request. Please try again.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  // Reject request
  const handleReject = async (connectionId: string) => {
    if (busyAction) return;

    setBusyAction(connectionId);
    setFeedback(null);

    try {
      await networkApi.reject(connectionId);

      setFeedback({
        type: 'success',
        message: 'Connection request declined.',
      });

      await invalidateConnections();
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not decline the request. Please try again.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  // Start conversation
  const handleMessage = async (userId: string) => {
    if (busyAction) return;

    setBusyAction(userId);
    setFeedback(null);

    try {
      const conversation = await messagingApi.startDirect(userId);

      navigate(`/messages?conv=${conversation.id}`);
    } catch {
      setFeedback({
        type: 'error',
        message: 'Unable to open conversation. Please try again.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const StudentList = ({
    students,
    loading,
    emptyMessage,
  }: {
    students: StudentProfile[];
    loading: boolean;
    emptyMessage: string;
  }) => {
    if (loading) {
      return (
        <div className="py-8 text-center text-sm text-slate-500">
          <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
          Finding students...
        </div>
      );
    }

    if (students.length === 0) {
      return (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
          <Users className="w-8 h-8 mx-auto text-slate-400 mb-3" />
          <p className="text-sm text-slate-500">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-3">
        {students.map((student) => (
          <StudentCard
            key={student.userId}
            student={student}
            onConnect={handleConnect}
            onMessage={handleMessage}
            busy={busyAction === student.userId || busyAction !== null}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">

      {/* Page Introduction */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-blue-700 to-teal-700 p-6 sm:p-8 text-white">
        <div className="relative z-10 max-w-2xl">

          <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/15 rounded-full px-3 py-1.5 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            SmartCampus Networking
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold">
            Your Network. Your Knowledge. Your Future.
          </h1>

          <p className="text-sm sm:text-base text-blue-100 mt-3 leading-relaxed">
            Connect with senior students, graduates and professionals
            from universities across Ethiopia. Find mentors, exchange
            knowledge and build relationships that support your future.
          </p>

          <div className="flex flex-wrap gap-3 mt-5 text-xs font-medium">
            <span className="bg-white/15 px-3 py-2 rounded-lg">
              Student Connections
            </span>
            <span className="bg-white/15 px-3 py-2 rounded-lg">
              Mentorship
            </span>
            <span className="bg-white/15 px-3 py-2 rounded-lg">
              Career Growth
            </span>
          </div>
        </div>

        <div className="absolute -right-16 -bottom-24 w-64 h-64 rounded-full border-[35px] border-white/10" />
      </section>

      {/* Feedback */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl p-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300'
              : 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            {feedback.message}
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Network Overview */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <Users className="w-5 h-5 text-blue-600 mb-3" />
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {connections.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            My Connections
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <UserPlus className="w-5 h-5 text-indigo-600 mb-3" />
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {pending.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Incoming Requests
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
          <GraduationCap className="w-5 h-5 text-teal-600 mb-3" />
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {recommended.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Recommended Students
          </p>
        </div>

      </section>

      {/* Incoming Connection Requests */}
      <section className="space-y-3">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Connection Requests
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Students who want to connect with you.
            </p>
          </div>

          {pending.length > 0 && (
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-full px-3 py-1 text-xs font-semibold">
              {pending.length} New
            </span>
          )}
        </div>

        {pendingLoading ? (
          <p className="text-sm text-slate-500 py-4">
            Loading connection requests...
          </p>
        ) : pending.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center">
            <UserPlus className="w-7 h-7 mx-auto text-slate-400 mb-2" />
            <p className="text-sm text-slate-500">
              No incoming connection requests yet.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {pending.map((request) => (
              <div
                key={request.connectionId}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-200 dark:border-blue-900/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white">
                    {request.otherUser.fullName}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {request.otherUser.universityShortCode || 'University'}
                    {' · '}
                    {request.otherUser.departmentName || 'Department'}
                  </p>
                </div>

                <div className="flex gap-2">

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => handleAccept(request.connectionId)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    Accept
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => handleReject(request.connectionId)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-950/30 text-red-600 text-xs font-semibold disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    Decline
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recommended Students */}
      <section className="space-y-3">

        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-teal-600" />

          <div>
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              Students You May Know
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Discover students who share your academic interests.
            </p>
          </div>
        </div>

        {recommendedError ? (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-600">
            Unable to load student recommendations.
          </div>
        ) : (
          <StudentList
            students={recommended}
            loading={recommendedLoading}
            emptyMessage="No recommendations available yet. Try searching for students."
          />
        )}
      </section>

      {/* Student Discovery and Search */}
      <section className="space-y-3">

        <div>
          <h2 className="font-bold text-base text-slate-900 dark:text-white">
            Discover Students Across Ethiopia
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Find classmates, senior students, graduates and potential mentors.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by student name, bio or interests..."
              aria-label="Search students"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

            <div>
              <label
                htmlFor="university-filter"
                className="block text-xs font-medium text-slate-500 mb-1.5"
              >
                University
              </label>

              <select
                id="university-filter"
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                disabled={universitiesLoading}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="">All Universities</option>

                {universities.map((university) => (
                  <option key={university.id} value={university.id}>
                    {university.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="academic-year-filter"
                className="block text-xs font-medium text-slate-500 mb-1.5"
              >
                Academic Experience
              </label>

              <select
                id="academic-year-filter"
                value={minYear}
                onChange={(e) => setMinYear(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="">Any Academic Year</option>
                <option value="2">Year 2+</option>
                <option value="3">Senior (Year 3+)</option>
                <option value="4">Year 4+</option>
              </select>
            </div>

          </div>

          {/* Mentor filter */}
          <label className="flex items-center gap-2 p-3 rounded-xl bg-teal-50 dark:bg-teal-950/20 cursor-pointer">
            <input
              type="checkbox"
              checked={mentoringOnly}
              onChange={(e) => setMentoringOnly(e.target.checked)}
              className="accent-teal-600"
            />

            <GraduationCap className="w-4 h-4 text-teal-600" />

            <span className="text-xs font-medium text-teal-800 dark:text-teal-300">
              Show only students available for mentorship
            </span>
          </label>

        </div>

        {/* Results */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Search Results
          </h3>

          <span className="text-xs text-slate-500">
            {filteredSearchResults.length} students
          </span>
        </div>

        {searchError ? (
          <div className="rounded-xl bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-600">
            Unable to search students. Please try again.
          </div>
        ) : (
          <StudentList
            students={filteredSearchResults}
            loading={searchLoading}
            emptyMessage="No matching students found. Try changing your search or filters."
          />
        )}

      </section>

      {/* My Connections */}
      <section className="space-y-3">

        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-slate-900 dark:text-white">
              My Network
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              People you have successfully connected with.
            </p>
          </div>

          <Handshake className="w-5 h-5 text-blue-600" />
        </div>

        {connectionsLoading ? (
          <p className="text-sm text-slate-500 py-4">
            Loading your network...
          </p>
        ) : connections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
            <Users className="w-8 h-8 mx-auto text-slate-400 mb-3" />

            <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">
              Your network starts here.
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Connect with students and experienced people to start building
              your academic and professional community.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

            {connections.map((connection) => (
              <div
                key={connection.connectionId}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4"
              >
                <div className="flex items-center justify-between gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/profile/${connection.otherUser.userId}`)
                    }
                    className="min-w-0 text-left"
                  >
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {connection.otherUser.fullName}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {connection.otherUser.universityShortCode || 'University'}
                      {' · '}
                      Year {connection.otherUser.academicYear || 'N/A'}
                    </p>
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() =>
                      handleMessage(connection.otherUser.userId)
                    }
                    title="Send message"
                    className="shrink-0 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 disabled:opacity-50"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}

      </section>

      {/* Community CTA */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-50 to-teal-50 dark:from-blue-950/30 dark:to-teal-950/20 border border-blue-100 dark:border-blue-900/40 p-5">

        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 text-blue-600">
            <BriefcaseBusiness className="w-5 h-5" />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Your experience can change someone's future.
            </h3>

            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
              If you have valuable knowledge or experience, consider
              making yourself available to guide junior students.
              SmartCampus grows when students help each other.
            </p>
          </div>
        </div>

      </section>

    </div>
  );
}
