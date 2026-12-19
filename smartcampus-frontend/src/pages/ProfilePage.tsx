import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, CheckCircle2, MessageSquare, UserPlus } from 'lucide-react';
import { academicApi, messagingApi, networkApi, profileApi } from '../api/services';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isMe = !userId || userId === user?.id;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', userId || 'me'],
    queryFn: () => (isMe ? profileApi.me() : profileApi.getById(userId!)),
  });

  const { data: allSkills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: academicApi.skills,
    enabled: isMe,
  });

  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [coursesStudying, setCoursesStudying] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [mentoringAvailable, setMentoringAvailable] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [visibility, setVisibility] = useState<'PUBLIC' | 'UNIVERSITY_ONLY' | 'CONNECTIONS_ONLY'>('PUBLIC');

  const startEdit = () => {
    if (!profile) return;
    setBio(profile.bio || '');
    setCoursesStudying(profile.coursesStudying || '');
    setExperienceSummary(profile.experienceSummary || '');
    setMentoringAvailable(profile.mentoringAvailable);
    setSelectedSkills(
      allSkills.filter((s) => profile.skills.includes(s.name)).map((s) => s.id)
    );
    setVisibility(profile.visibility);
    setEditing(true);
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    await profileApi.updateMe({
      bio,
      coursesStudying,
      experienceSummary,
      mentoringAvailable,
      skillIds: selectedSkills,
      visibility,
    });
    setEditing(false);
    queryClient.invalidateQueries({ queryKey: ['profile'] });
  };

  if (isLoading || !profile) {
    return <div className="text-center py-10 text-sm text-slate-500">Loading profile...</div>;
  }

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 text-white flex items-center justify-center text-2xl font-bold">
              {profile.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">{profile.fullName}</h1>
                {profile.verificationStatus === 'VERIFIED' && (
                  <CheckCircle2 className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {profile.departmentName || 'Computing'} · Year {profile.academicYear} ·{' '}
                {profile.universityName || 'Ethiopia'}
              </p>
              <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                <span>{profile.connectionCount} connections</span>
                <span className="flex items-center gap-1 text-teal-600 font-semibold">
                  <Award className="w-3.5 h-3.5" /> {profile.reputationPoints} reputation
                </span>
              </div>
            </div>
          </div>

          {isMe ? (
            <button
              onClick={startEdit}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => networkApi.request(profile.userId)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" /> Connect
              </button>
              <button
                onClick={async () => {
                  const conv = await messagingApi.startDirect(profile.userId);
                  navigate(`/messages?conv=${conv.id}`);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4" /> Message
              </button>
            </div>
          )}
        </div>

        {profile.bio && <p className="text-sm text-slate-700 dark:text-slate-300">{profile.bio}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <h3 className="font-semibold text-slate-500 uppercase mb-1.5">Skills</h3>
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.length ? (
                profile.skills.map((s) => (
                  <span key={s} className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-medium">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-slate-400">No skills added yet</span>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-500 uppercase mb-1.5">Mentoring & Courses</h3>
            <p className="text-slate-700 dark:text-slate-300">
              {profile.mentoringAvailable ? 'Available for student mentoring' : 'Not currently mentoring'}
            </p>
            {profile.coursesStudying && (
              <p className="text-slate-500 mt-1">Courses: {profile.coursesStudying}</p>
            )}
          </div>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={saveEdit}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="font-bold text-base">Update Profile</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Courses Studying</label>
            <input
              value={coursesStudying}
              onChange={(e) => setCoursesStudying(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Experience</label>
            <input
              value={experienceSummary}
              onChange={(e) => setExperienceSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Skills</label>
            <div className="flex flex-wrap gap-2">
              {allSkills.map((sk) => {
                const active = selectedSkills.includes(sk.id);
                return (
                  <button
                    type="button"
                    key={sk.id}
                    onClick={() =>
                      setSelectedSkills((prev) =>
                        active ? prev.filter((id) => id !== sk.id) : [...prev, sk.id]
                      )
                    }
                    className={`text-xs px-2.5 py-1 rounded-lg border ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {sk.name}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={mentoringAvailable}
              onChange={(e) => setMentoringAvailable(e.target.checked)}
            />
            Available to mentor junior students
          </label>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Profile Visibility</label>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as 'PUBLIC' | 'UNIVERSITY_ONLY' | 'CONNECTIONS_ONLY')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            >
              <option value="PUBLIC">Public</option>
              <option value="UNIVERSITY_ONLY">University Only</option>
              <option value="CONNECTIONS_ONLY">Connections Only</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
