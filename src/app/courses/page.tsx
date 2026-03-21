'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, Filter, Star, Clock, GraduationCap, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchCourses = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    params.set('page', page.toString());
    params.set('limit', '12');

    try {
      const res = await fetch(`/api/courses?${params}`);
      const data = await res.json();
      setCourses(data.courses || []);
      setCategories(data.categories || []);
      setTotalPages(data.totalPages || 1);
    } catch { /* empty */ }
    setLoading(false);
  };

  useEffect(() => { fetchCourses(); }, [page, category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCourses();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">All <span className="gradient-text">Courses</span></h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">Explore our comprehensive collection of courses</p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search courses, topics, instructors..."
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </form>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            <select
              value={category}
              onChange={e => { setCategory(e.target.value); setPage(1); }}
              className="pl-10 pr-8 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none min-w-[180px]"
            >
              <option value="">All Categories</option>
              {categories.map((cat: any) => (
                <option key={cat.category} value={cat.category}>{cat.category} ({cat.count})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 dark:text-gray-400 text-lg">No courses found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {courses.map((course: any) => (
                <Link key={course.id} href={`/courses/${course.id}`} className="glass-strong rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 group">
                  <div className="relative h-40 bg-gradient-to-br from-indigo-500 to-purple-600 overflow-hidden">
                    <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(course.title)}&background=6366f1&color=fff&size=400&font-size=0.25`; }} />
                    <div className="absolute top-2 left-2">
                      {course.isPremium ? <span className="px-2 py-0.5 bg-amber-500 text-white text-xs font-bold rounded-lg">PREMIUM</span> : <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-bold rounded-lg">FREE</span>}
                    </div>
                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-0.5 bg-black/50 backdrop-blur text-white text-xs rounded-lg">{course.totalLessons} Lessons</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{course.subcategory || course.category}</span>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm mt-1 line-clamp-2">{course.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-2"><GraduationCap className="w-3 h-3" /> {course.instructor}</p>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{course.rating}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" /> {course.duration}</div>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">{course.isPremium ? `₹${course.price}` : 'Free'}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
