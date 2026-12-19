import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/services';

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const { data: stats } = useQuery({ queryKey: ['admin-stats'], queryFn: adminApi.stats });
  const { data: reports } = useQuery({ queryKey: ['admin-reports'], queryFn: adminApi.reports });
  const { data: users } = useQuery({ queryKey: ['admin-users'], queryFn: () => adminApi.users() });

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-bold">Admin & Moderation Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(stats).map(([k, v]) => (
            <div key={k} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-[11px] uppercase text-slate-500">{k.replace(/([A-Z])/g, ' $1')}</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{v}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h2 className="font-bold text-sm">Content Reports</h2>
        {reports?.content.length === 0 ? (
          <p className="text-xs text-slate-500">No reports in queue.</p>
        ) : (
          reports?.content.map((r: any) => (
            <div key={r.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-semibold">{r.targetType} — {r.reason}</p>
                <p className="text-slate-500">Reported by {r.reporterName} · Status: {r.status}</p>
              </div>
              {r.status === 'PENDING' && (
                <div className="flex gap-1.5">
                  <button
                    onClick={async () => {
                      await adminApi.resolveReport(r.id, 'RESOLVED', 'Action taken');
                      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-teal-600 text-white"
                  >
                    Resolve
                  </button>
                  <button
                    onClick={async () => {
                      await adminApi.resolveReport(r.id, 'DISMISSED', 'No violation');
                      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
        <h2 className="font-bold text-sm">User Management</h2>
        {users?.content.map((u: any) => (
          <div key={u.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <div>
              <p className="font-semibold">{u.fullName} ({u.email})</p>
              <p className="text-slate-500">Roles: {u.roles?.join(', ')} · {u.verificationStatus}</p>
            </div>
            <div className="flex gap-1.5">
              <button
                onClick={async () => {
                  await adminApi.verifyUser(u.id, 'VERIFIED');
                  queryClient.invalidateQueries({ queryKey: ['admin-users'] });
                }}
                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white"
              >
                Verify
              </button>
              <button
                onClick={async () => {
                  await adminApi.suspendUser(u.id, !u.suspended, 'Admin action');
                  queryClient.invalidateQueries({ queryKey: ['admin-users'] });
                }}
                className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600"
              >
                {u.suspended ? 'Unsuspend' : 'Suspend'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
