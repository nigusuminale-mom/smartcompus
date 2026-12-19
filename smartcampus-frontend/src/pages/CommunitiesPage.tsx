
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Globe,
  Plus,
  Users,
  Search,
  X,
  RefreshCw,
  Check,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

import { communityApi } from '../api/services';
import type { CommunityType } from '../types';

const COMMUNITY_TYPES: CommunityType[] = [
  'UNIVERSITY',
  'DEPARTMENT',
  'ACADEMIC_YEAR',
  'COURSE',
  'SKILL',
  'INTEREST',
];

export function CommunitiesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<CommunityType>('SKILL');
  const [description, setDescription] = useState('');

  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  const [isCreating, setIsCreating] = useState(false);
  const [busyCommunityId, setBusyCommunityId] = useState<string | null>(null);

  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const {
    data: communities,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['communities'],
    queryFn: () => communityApi.list({ page: 0 }),
  });

  const communityList = communities?.content ?? [];

  const filteredCommunities = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return communityList.filter((community) => {
      const matchesSearch =
        !normalizedSearch ||
        community.name.toLowerCase().includes(normalizedSearch) ||
        community.description.toLowerCase().includes(normalizedSearch);

      const matchesType =
        selectedType === 'ALL' || community.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [communityList, search, selectedType]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName || !trimmedDescription) {
      setFormError('Please provide a community name and description.');
      return;
    }

    if (isCreating) return;

    setIsCreating(true);
    setFormError('');
    setSuccessMessage('');

    try {
      await communityApi.create({
        name: trimmedName,
        type,
        description: trimmedDescription,
      });

      setName('');
      setDescription('');
      setType('SKILL');
      setShowCreate(false);

      await queryClient.invalidateQueries({
        queryKey: ['communities'],
      });

      setSuccessMessage('Your community was created successfully.');
    } catch {
      setFormError('Unable to create community. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const toggleJoin = async (id: string, joined: boolean) => {
    if (busyCommunityId) return;

    setBusyCommunityId(id);
    setActionError('');
    setSuccessMessage('');

    try {
      if (joined) {
        await communityApi.leave(id);
      } else {
        await communityApi.join(id);
      }

      await queryClient.invalidateQueries({
        queryKey: ['communities'],
      });

      setSuccessMessage(
        joined
          ? 'You left the community.'
          : 'You successfully joined the community!'
      );
    } catch {
      setActionError(
        joined
          ? 'Unable to leave this community. Please try again.'
          : 'Unable to join this community. Please try again.'
      );
    } finally {
      setBusyCommunityId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">

      {/* Header */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-100">
              <Globe size={18} />
              <span className="text-xs font-semibold uppercase tracking-wider">
                SmartCampus Network
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold">
              Discover Your Community
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">
              Connect with students who share your university,
              academic interests, skills, and ambitions.
              Learn together and grow together.
            </p>
          </div>

          <button
            onClick={() => {
              setShowCreate((previous) => !previous);
              setFormError('');
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            {showCreate ? <X size={17} /> : <Plus size={17} />}
            {showCreate ? 'Close' : 'Create Community'}
          </button>
        </div>
      </section>

      {/* Feedback */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300">
          <Check size={17} />
          {successMessage}
          <button
            onClick={() => setSuccessMessage('')}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {actionError}
        </div>
      )}

      {/* Create Community */}
      {showCreate && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="text-blue-600" size={19} />
            <h2 className="font-bold">Create a New Community</h2>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Community Name
              </label>

              <input
                required
                minLength={3}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Java Developers Ethiopia"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Community Category
              </label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value as CommunityType)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              >
                {COMMUNITY_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Description
              </label>

              <textarea
                required
                minLength={10}
                maxLength={500}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the purpose of your community and what members can learn or share..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {description.length}/500
              </p>
            </div>

            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold dark:border-slate-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isCreating}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isCreating ? 'Creating...' : 'Create Community'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search and Filters */}
      <section className="space-y-3">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search communities by name or description..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedType('ALL')}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              selectedType === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            All Communities
          </button>

          {COMMUNITY_TYPES.map((item) => (
            <button
              key={item}
              onClick={() => setSelectedType(item)}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                selectedType === item
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {item.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </section>

      {/* Community Results */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            Explore Communities
          </h2>

          <span className="text-xs text-slate-500">
            {filteredCommunities.length} communities
          </span>
        </div>

        {isLoading && (
          <div className="py-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="mt-3 text-sm text-slate-500">
              Discovering communities...
            </p>
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900 dark:bg-slate-900">
            <AlertCircle className="mx-auto text-red-500" size={32} />

            <p className="mt-3 text-sm font-semibold">
              Unable to load communities
            </p>

            <button
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !isError && filteredCommunities.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-slate-700">
            <Users className="mx-auto text-slate-400" size={40} />

            <h3 className="mt-3 font-bold">
              No communities found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search or category, or create a new community.
            </p>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredCommunities.map((community) => (
              <article
                key={community.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  onClick={() =>
                    navigate(`/communities/${community.slug}`)
                  }
                  className="text-left"
                >
                  <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                    {community.type.replace(/_/g, ' ')}
                  </span>

                  <h3 className="mt-3 text-base font-bold transition hover:text-blue-600">
                    {community.name}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">
                    {community.description}
                  </p>
                </button>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users size={15} />
                    {community.memberCount} members
                  </span>

                  <button
                    onClick={() =>
                      toggleJoin(community.id, community.joined)
                    }
                    disabled={busyCommunityId !== null}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      community.joined
                        ? 'border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {busyCommunityId === community.id
                      ? 'Please wait...'
                      : community.joined
                        ? 'Joined'
                        : 'Join Community'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
