'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Star, Clock, Users, BookOpen, CheckCircle, GraduationCap, Heart, Loader2, Play, ChevronDown, ChevronUp } from 'lucide-react';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [wishlisting, setWishlisting] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch(`/api/courses/${id}`).then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleEnroll = async () => {
    if (!user) { router.push('/login'); return; }
    setEnrolling(true);
    try {
      const res = await fetch(`/api/courses/${id}/enroll`, { method: 'POST' });
      if (res.ok) {
        router.push(`/courses/${id}/learn`);
      } else {
        const err = await res.json();
        if (err.error === 'Already enrolled') router.push(`/courses/${id}/learn`);
      }
    } catch { /* empty */ }
    setEnrolling(false);
  };

  const handleWishlist = async () => {
    if (!user) { router.push('/login'); return; }
    setWishlisting(true);
    try {
      if (data.isWishlisted) {
        await fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
        setData((prev: any) => ({ ...prev, isWishlisted: false }));
      } else {
        await fetch('/api/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ courseId: id }) });
        setData((prev: any) => ({ ...prev, isWishlisted: true }));
      }
    } catch { /* empty */ }
    setWishlisting(false);
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId); else next.add(sectionId);
      return next;
    });
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;
  if (!data?.course) return <div className="min-h-screen flex items-center justify-center"><p className="text-gray-500">Course not found</p></div>;

  const { course, sections, isEnrolled, isWishlisted } = data;
  const whatYouLearn = Array.isArray(course.whatYouLearn) ? course.whatYouLearn : [];
  const totalLessons = sections.reduce((acc: number, s: any) => acc + (s.lessons?.length || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-white/20 rounded-lg text-sm font-medium">{course.category}</span>
                {course.isPremium ? <span className="px-3 py-1 bg-amber-500 rounded-lg text-sm font-bold">PREMIUM</span> : <span className="px-3 py-1 bg-green-500 rounded-lg text-sm font-bold">FREE</span>}
                <span className="px-3 py-1 bg-white/20 rounded-lg text-sm">{course.level}</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
              <p className="text-indigo-100 text-lg mb-6 line-clamp-3">{course.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-indigo-200">
                <div className="flex items-center gap-1"><Star className="w-4 h-4 text-amber-400 fill-amber-400" /> {course.rating} rating</div>
                <div className="flex items-center gap-1"><Users className="w-4 h-4" /> {course.studentsEnrolled?.toLocaleString()} students</div>
                <div className="flex items-center gap-1"><GraduationCap className="w-4 h-4" /> {course.instructor}</div>
                <div className="flex items-center gap-1"><Clock className="w-4 h-4" /> {course.duration}</div>
                <div className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> {totalLessons} lessons</div>
              </div>
            </div>

            {/* Enroll Card */}
            <div className="glass-strong rounded-2xl p-6 text-gray-900 dark:text-white shadow-2xl">
              <div className="relative h-44 rounded-xl overflow-hidden mb-4 bg-gray-200">
                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(course.title)}&background=6366f1&color=fff&size=400&font-size=0.25`; }} />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center"><Play className="w-6 h-6 text-indigo-600 ml-1" /></div>
                </div>
              </div>
              {course.isPremium ? (
                <div className="mb-4">
                  <span className="text-3xl font-bold">&#8377;{course.price}</span>
                  <span className="text-sm text-gray-500 ml-2">+18% GST</span>
                </div>
              ) : (
                <div className="mb-4"><span className="text-3xl font-bold text-green-600">Free</span></div>
              )}
              {isEnrolled ? (
                <Link href={`/courses/${id}/learn`} className="w-full block text-center py-3 rounded-xl font-semibold gradient-btn">Continue Learning</Link>
              ) : (
                <button onClick={handleEnroll} disabled={enrolling} className="w-full py-3 rounded-xl font-semibold gradient-btn disabled:opacity-60 flex items-center justify-center gap-2">
                  {enrolling ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  {course.isPremium ? 'Buy Now' : 'Enroll for Free'}
                </button>
              )}
              <button onClick={handleWishlist} disabled={wishlisting} className={`w-full mt-3 py-3 rounded-xl font-medium border transition-all flex items-center justify-center gap-2 ${isWishlisted ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                {isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* What You'll Learn */}
            {whatYouLearn.length > 0 && (
              <div className="glass-strong rounded-2xl p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">What You&apos;ll Learn</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {whatYouLearn.map((item: string, i: number) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Course Curriculum */}
            <div className="glass-strong rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Course Curriculum</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{sections.length} sections · {totalLessons} lessons</p>
              <div className="space-y-2">
                {sections.map((section: any) => (
                  <div key={section.id} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                    <button onClick={() => toggleSection(section.id)} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <div className="flex items-center gap-2">
                        {expandedSections.has(section.id) ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                        <span className="font-medium text-gray-900 dark:text-white text-sm">{section.title}</span>
                      </div>
                      <span className="text-xs text-gray-500">{section.lessons?.length || 0} lessons</span>
                    </button>
                    {expandedSections.has(section.id) && section.lessons && (
                      <div className="border-t border-gray-200 dark:border-gray-700">
                        {section.lessons.map((lesson: any) => (
                          <div key={lesson.id} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800/30 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                            <Play className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="flex-1 text-gray-700 dark:text-gray-300">{lesson.title}</span>
                            <span className="text-xs text-gray-500">{lesson.duration}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="glass-strong rounded-2xl p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Description</h2>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{course.description}</p>
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="glass-strong rounded-2xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Course Info</h3>
              <div className="space-y-3">
                {[
                  { label: 'Category', value: course.category },
                  { label: 'Subcategory', value: course.subcategory },
                  { label: 'Level', value: course.level },
                  { label: 'Duration', value: course.duration },
                  { label: 'Lessons', value: `${totalLessons} lessons` },
                  { label: 'Instructor', value: course.instructor },
                  { label: 'Students', value: course.studentsEnrolled?.toLocaleString() },
                ].map((info, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                    <span className="text-sm text-gray-500 dark:text-gray-400">{info.label}</span>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{info.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
