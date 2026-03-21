'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { BookOpen, Award, CheckCircle, DollarSign, Clock, TrendingUp, GraduationCap, Heart, ScrollText, BarChart3, User, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      Promise.all([
        fetch('/api/auth/me').then(r => r.json()),
        fetch('/api/progress').then(r => r.json()),
      ]).then(([meData, progressData]) => {
        setData(meData);
        setEnrolledCourses(progressData.courses || []);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user || !data) return null;

  const stats = data.stats || {};
  const activity = data.activity || [];

  const sidebarItems = [
    { id: 'overview', icon: BarChart3, label: 'Overview' },
    { id: 'courses', icon: BookOpen, label: 'My Free Courses' },
    { id: 'premium', icon: Award, label: 'Premium Courses' },
    { id: 'certificates', icon: ScrollText, label: 'Certificates' },
    { id: 'wishlist', icon: Heart, label: 'Wishlist' },
  ];

  const freeCourses = enrolledCourses.filter((c: any) => !c.isPremium);
  const premiumCourses = enrolledCourses.filter((c: any) => c.isPremium);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-72 min-h-screen bg-gradient-to-b from-indigo-600 via-indigo-700 to-purple-800 text-white p-6 fixed left-0 top-16">
          {/* Profile */}
          <div className="text-center mb-8 pt-4">
            <div className="w-20 h-20 mx-auto bg-white/20 rounded-2xl flex items-center justify-center mb-3 backdrop-blur">
              <User className="w-10 h-10 text-white" />
            </div>
            <h3 className="font-semibold text-lg">{user.fullName}</h3>
            <p className="text-indigo-200 text-sm mt-1">{user.email}</p>
          </div>

          {/* Menu */}
          <nav className="space-y-1 flex-1">
            {sidebarItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-white/20 text-white shadow-lg'
                    : 'text-indigo-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile Tabs */}
        <div className="lg:hidden fixed top-16 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
          <div className="flex p-2 gap-1">
            {sidebarItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  activeTab === item.id
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 lg:ml-72 p-6 lg:p-8 mt-12 lg:mt-0">
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: BookOpen, label: 'Enrolled Courses', value: stats.enrolledCourses || 0, color: 'from-blue-500 to-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                  { icon: CheckCircle, label: 'Completed Courses', value: stats.completedCourses || 0, color: 'from-green-500 to-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
                  { icon: TrendingUp, label: 'Lessons Done', value: stats.lessonsCompleted || 0, color: 'from-purple-500 to-purple-600', bg: 'bg-purple-50 dark:bg-purple-900/20' },
                  { icon: DollarSign, label: 'Total Spent', value: `₹${stats.totalSpent || 0}`, color: 'from-amber-500 to-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
                ].map((stat, i) => (
                  <div key={i} className={`${stat.bg} rounded-2xl p-5 border border-gray-200/50 dark:border-gray-700/50`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                        <stat.icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Course Progress */}
              {enrolledCourses.length > 0 && (
                <div className="glass-strong rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Course Progress</h2>
                  <div className="space-y-4">
                    {enrolledCourses.slice(0, 5).map((course: any) => (
                      <div key={course.courseId} className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                          <GraduationCap className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{course.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500" style={{ width: `${course.progressPercentage}%` }} />
                            </div>
                            <span className="text-xs text-gray-500 font-medium">{course.progressPercentage}%</span>
                          </div>
                        </div>
                        <Link href={`/courses/${course.courseId}/learn`} className="text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline whitespace-nowrap">
                          Continue
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Activity */}
              <div className="glass-strong rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
                {activity.length === 0 ? (
                  <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">No recent activity. Start learning to see your progress here!</p>
                ) : (
                  <div className="space-y-3">
                    {activity.slice(0, 8).map((act: any, i: number) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          act.action === 'login' ? 'bg-blue-100 dark:bg-blue-900/30' :
                          act.action === 'enrollment' ? 'bg-green-100 dark:bg-green-900/30' :
                          act.action === 'lesson_complete' ? 'bg-purple-100 dark:bg-purple-900/30' :
                          act.action === 'quiz_attempt' ? 'bg-amber-100 dark:bg-amber-900/30' :
                          'bg-gray-100 dark:bg-gray-800'
                        }`}>
                          <Clock className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 dark:text-white truncate">{act.details}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(act.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Free Courses</h1>
              {freeCourses.length === 0 ? (
                <div className="text-center py-16 glass-strong rounded-2xl">
                  <BookOpen className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No free courses enrolled yet</p>
                  <Link href="/courses/free" className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-medium inline-block">Browse Free Courses</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {freeCourses.map((course: any) => (
                    <CourseProgressCard key={course.courseId} course={course} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'premium' && (
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Premium Courses</h1>
              {premiumCourses.length === 0 ? (
                <div className="text-center py-16 glass-strong rounded-2xl">
                  <Award className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No premium courses enrolled yet</p>
                  <Link href="/courses/premium" className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-medium inline-block">Browse Premium Courses</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {premiumCourses.map((course: any) => (
                    <CourseProgressCard key={course.courseId} course={course} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'certificates' && <CertificatesTab />}
          {activeTab === 'wishlist' && <WishlistTab />}
        </main>
      </div>
    </div>
  );
}

function CourseProgressCard({ course }: { course: any }) {
  return (
    <div className="glass-strong rounded-2xl p-5 hover:shadow-lg transition-all">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <GraduationCap className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-white truncate">{course.title}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{course.instructor} · {course.category}</p>
          <div className="flex items-center gap-2 mt-3">
            <div className="flex-1 h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all" style={{ width: `${course.progressPercentage}%` }} />
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{course.progressPercentage}%</span>
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-gray-500">{course.completedLessons}/{course.totalLessons} lessons</span>
            <Link href={`/courses/${course.courseId}/learn`} className="text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
              {course.progressPercentage === 100 ? 'Review' : 'Continue'}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function CertificatesTab() {
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/certificates').then(r => r.json()).then(d => { setCerts(d.certificates || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Certificates</h1>
      {certs.length === 0 ? (
        <div className="text-center py-16 glass-strong rounded-2xl">
          <ScrollText className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Complete a course to earn your first certificate!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certs.map((cert: any) => (
            <div key={cert.id} className="glass-strong rounded-2xl p-6 border-2 border-amber-200 dark:border-amber-800">
              <div className="flex items-center gap-3 mb-4">
                <Award className="w-10 h-10 text-amber-500" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{cert.courseTitle}</h3>
                  <p className="text-sm text-gray-500">{cert.instructor} · {cert.category}</p>
                </div>
              </div>
              <div className="text-center py-4 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-xl">
                <p className="text-lg font-bold text-amber-700 dark:text-amber-400">Certificate of Completion</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Awarded to {cert.fullName}</p>
                <p className="text-xs text-gray-500 mt-2">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function WishlistTab() {
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/wishlist').then(r => r.json()).then(d => { setWishlist(d.wishlist || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const removeFromWishlist = async (courseId: string) => {
    await fetch(`/api/wishlist/${courseId}`, { method: 'DELETE' });
    setWishlist(prev => prev.filter(w => w.courseId !== courseId));
  };

  if (loading) return <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Wishlist</h1>
      {wishlist.length === 0 ? (
        <div className="text-center py-16 glass-strong rounded-2xl">
          <Heart className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">Your wishlist is empty</p>
          <Link href="/courses" className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-medium inline-block">Browse Courses</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wishlist.map((item: any) => (
            <div key={item.id} className="glass-strong rounded-2xl p-5 hover:shadow-lg transition-all">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{item.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{item.instructor} · {item.category}</p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 dark:text-white">{item.isPremium ? `₹${item.price}` : 'Free'}</span>
                <div className="flex gap-2">
                  <Link href={`/courses/${item.courseId}`} className="text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">View</Link>
                  <button onClick={() => removeFromWishlist(item.courseId)} className="text-sm text-red-500 hover:underline">Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
