import { useState } from 'react';
import { Clock3, GraduationCap, Search, Star } from 'lucide-react';

const courses = [
	{
		title: 'Java from Basics to Backend',
		instructor: 'Mekdes Alemu',
		category: 'Programming',
		duration: '18 hours',
		level: 'Beginner',
		rating: 4.8,
		price: 'ETB 1,200',
	},
	{
		title: 'Cybersecurity Fundamentals',
		instructor: 'Daniel Tesfaye',
		category: 'Security',
		duration: '12 hours',
		level: 'Intermediate',
		rating: 4.7,
		price: 'ETB 950',
	},
	{
		title: 'React & Modern Frontend',
		instructor: 'Sara Bekele',
		category: 'Web Development',
		duration: '16 hours',
		level: 'Intermediate',
		rating: 4.9,
		price: 'ETB 1,400',
	},
	{
		title: 'Introduction to Artificial Intelligence',
		instructor: 'Abel Worku',
		category: 'AI',
		duration: '10 hours',
		level: 'Beginner',
		rating: 4.6,
		price: 'Free',
	},
];

export function CoursesPage() {
	const [query, setQuery] = useState('');
	const filtered = courses.filter((course) =>
		`${course.title} ${course.category} ${course.instructor}`
			.toLowerCase()
			.includes(query.toLowerCase())
	);

	return (
		<div className="space-y-5">
			<div>
				<h1 className="text-xl font-bold">Course Marketplace</h1>
				<p className="text-sm text-slate-500">
					Build practical skills with structured learning programs.
				</p>
			</div>
			<div className="relative">
				<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
				<input
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Search courses or instructors..."
					className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
				/>
			</div>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{filtered.map((course) => (
					<article
						key={course.title}
						className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
					>
						<div className="h-28 bg-gradient-to-br from-blue-600 to-teal-500 p-5 flex items-end">
							<span className="px-2.5 py-1 rounded-lg bg-white/90 text-blue-700 text-xs font-bold">
								{course.category}
							</span>
						</div>
						<div className="p-5 space-y-3">
							<h2 className="font-bold">{course.title}</h2>
							<p className="text-xs text-slate-500">
								With {course.instructor}
							</p>
							<div className="flex flex-wrap gap-3 text-xs text-slate-500">
								<span className="flex items-center gap-1">
									<Clock3 className="w-3.5 h-3.5" /> {course.duration}
								</span>
								<span className="flex items-center gap-1">
									<GraduationCap className="w-3.5 h-3.5" /> {course.level}
								</span>
								<span className="flex items-center gap-1 text-amber-600">
									<Star className="w-3.5 h-3.5 fill-current" />{' '}
									{course.rating}
								</span>
							</div>
							<div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
								<span className="font-bold text-sm">{course.price}</span>
								<button className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">
									View Course
								</button>
							</div>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}
