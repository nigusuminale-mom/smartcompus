import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { academicApi, authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';

const fallbackUniversities = [
	{
		id: '22222222-2222-2222-2222-222222222201',
		name: 'Bahir Dar University',
		shortCode: 'BDU',
		city: 'Bahir Dar',
		region: 'Amhara',
	},
	{
		id: '22222222-2222-2222-2222-222222222202',
		name: 'Addis Ababa University',
		shortCode: 'AAU',
		city: 'Addis Ababa',
		region: 'Addis Ababa',
	},
	{
		id: '22222222-2222-2222-2222-222222222203',
		name: 'University of Gondar',
		shortCode: 'UoG',
		city: 'Gondar',
		region: 'Amhara',
	},
	{
		id: '22222222-2222-2222-2222-222222222204',
		name: 'Addis Ababa Science and Technology University',
		shortCode: 'AASTU',
		city: 'Addis Ababa',
		region: 'Addis Ababa',
	},
	{
		id: '22222222-2222-2222-2222-222222222205',
		name: 'Jimma University',
		shortCode: 'JU',
		city: 'Jimma',
		region: 'Oromia',
	},
	{
		id: '22222222-2222-2222-2222-222222222206',
		name: 'Hawassa University',
		shortCode: 'HU',
		city: 'Hawassa',
		region: 'Sidama',
	},
	{
		id: '22222222-2222-2222-2222-222222222207',
		name: 'Mekelle University',
		shortCode: 'MU',
		city: 'Mekelle',
		region: 'Tigray',
	},
	{
		id: '22222222-2222-2222-2222-222222222208',
		name: 'Wolkite University',
		shortCode: 'WKU',
		city: 'Wolkite',
		region: 'Central Ethiopia',
	},
];

export function RegisterPage() {
	const [fullName, setFullName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [universityId, setUniversityId] = useState('');
	const [facultyId, setFacultyId] = useState('');
	const [departmentId, setDepartmentId] = useState('');
	const [academicYear, setAcademicYear] = useState(1);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	const [accountType, setAccountType] = useState('STUDENT');

	const { setSession } = useAuth();
	const navigate = useNavigate();

	const {
		data: universities = [],
		isLoading: universitiesLoading,
		isError: universitiesError,
	} = useQuery({
		queryKey: ['universities'],
		queryFn: academicApi.universities,
	});

	const universityOptions =
		universities.length > 0
			? universities
			: universitiesError
			? fallbackUniversities
			: [];

	const { data: faculties = [] } = useQuery({
		queryKey: ['faculties', universityId],
		queryFn: () => academicApi.faculties(universityId),
		enabled: Boolean(universityId),
	});

	const { data: departments = [] } = useQuery({
		queryKey: ['departments', facultyId],
		queryFn: () => academicApi.departments(facultyId),
		enabled: Boolean(facultyId),
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setLoading(true);
		try {
			const auth = await authApi.register({
				fullName,
				email,
				password,
				universityId: universityId || null,
				facultyId: facultyId || null,
				departmentId: departmentId || null,
				academicYear,
				accountType,
			});
			setSession(auth);
			navigate('/');
		} catch (err: any) {
			setError(err.response?.data?.message || 'Registration failed.');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-teal-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 py-8">
			<div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-lg space-y-5">
				<div className="text-center">
					<h1 className="text-2xl font-bold text-slate-900 dark:text-white">
						Join SmartCampus Ethiopia
					</h1>
					<p className="text-sm text-slate-500">
						Connect with seniors, peers, and mentors across Ethiopia
					</p>
				</div>

				{error && (
					<div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 text-sm">
						{error}
					</div>
				)}

				<form onSubmit={handleSubmit} className="space-y-3.5">
					<div>
						<label className="block text-xs font-semibold mb-1">
							Full Name
						</label>
						<input
							required
							value={fullName}
							onChange={(e) => setFullName(e.target.value)}
							placeholder="e.g. Abebe Kebede"
							className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
						/>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold mb-1">Email</label>
							<input
								type="email"
								required
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								placeholder="abebe@bdu.edu.et"
								className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
							/>
						</div>
						<div>
							<label className="block text-xs font-semibold mb-1">
								Password (min 8 chars)
							</label>
							<input
								type="password"
								required
								minLength={8}
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
							/>
						</div>
					</div>

					<div>
						<label className="block text-xs font-semibold mb-1">University</label>
						<select
							value={universityId}
							onChange={(e) => {
								setUniversityId(e.target.value);
								setFacultyId('');
								setDepartmentId('');
							}}
							className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
						>
							<option value="">
								{universitiesLoading ? 'Loading Universities...' : 'Select University'}
							</option>
							{universityOptions.map((u) => (
								<option key={u.id} value={u.id}>
									{u.name} ({u.shortCode})
								</option>
							))}
						</select>
						{universitiesError && (
							<p className="mt-1 text-xs text-amber-600">
								Could not load live universities. Showing available seeded options.
							</p>
						)}
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold mb-1">
								Faculty / Institute
							</label>
							<select
								value={facultyId}
								disabled={!universityId}
								onChange={(e) => {
									setFacultyId(e.target.value);
									setDepartmentId('');
								}}
								className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm disabled:opacity-50"
							>
								<option value="">Select Faculty</option>
								{faculties.map((f) => (
									<option key={f.id} value={f.id}>
										{f.name}
									</option>
								))}
							</select>
						</div>

						<div>
							<label className="block text-xs font-semibold mb-1">
								Department
							</label>
							<select
								value={departmentId}
								disabled={!facultyId}
								onChange={(e) => setDepartmentId(e.target.value)}
								className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm disabled:opacity-50"
							>
								<option value="">Select Department</option>
								{departments.map((d) => (
									<option key={d.id} value={d.id}>
										{d.name}
									</option>
								))}
							</select>
						</div>
					</div>

					<div>
						<label className="block text-xs font-semibold mb-1">
							Academic Year
						</label>
						<select
							value={academicYear}
							onChange={(e) => setAcademicYear(Number(e.target.value))}
							className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
						>
							{[1, 2, 3, 4, 5, 6].map((y) => (
								<option key={y} value={y}>
									Year {y}{' '}
									{y === 1 ? '(Freshman)' : y >= 3 ? '(Senior)' : ''}
								</option>
							))}
							<option value={7}>Graduate / Professional</option>
						</select>
					</div>

					<div>
						<label className="block text-xs font-semibold mb-1">Account Type</label>
						<select
							value={accountType}
							onChange={(e) => setAccountType(e.target.value)}
							className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
						>
							<option value="STUDENT">Student</option>
							<option value="SENIOR_STUDENT">Senior Student</option>
							<option value="PROFESSIONAL">Graduate / Professional</option>
							<option value="TUTOR">Tutor / Mentor</option>
							<option value="INSTITUTION">Institution / Staff</option>
							<option value="EMPLOYER">Employer</option>
						</select>
						<p className="mt-1 text-[11px] text-slate-500">
							Account categories do not grant verified status automatically.
						</p>
					</div>

					<button
						type="submit"
						disabled={loading}
						className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition disabled:opacity-60"
					>
						{loading ? 'Creating Account...' : 'Create Account'}
					</button>
				</form>

				<p className="text-center text-xs text-slate-500">
					Already registered?{' '}
					<Link
						to="/login"
						className="text-blue-600 font-semibold hover:underline"
					>
						Sign in
					</Link>
				</p>
			</div>
		</div>
	);
}
