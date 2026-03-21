'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GraduationCap, BookOpen, Award, Bot, Shield, Star, Clock, Users } from 'lucide-react';

export default function HomePage() {
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/courses?limit=6&isPremium=true')
      .then(r => r.json())
      .then(data => setCourses(data.courses || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1920&q=80')` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/50" />
        <div className="relative z-10 mx-4 max-w-2xl w-full">
          <div className="glass-strong rounded-3xl p-8 md:p-12 text-center shadow-2xl">
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Unlock Your Potential</span><br />
              <span className="text-gray-800 dark:text-white">with EDUBLOOM</span>
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-lg mb-8">Join 100,000+ learners mastering new skills with expert-led courses</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/courses/free" className="px-8 py-3 rounded-xl font-medium gradient-btn">Free Courses</Link>
              <Link href="/courses/premium" className="px-8 py-3 rounded-xl font-medium bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all shadow-lg">Premium Courses</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose EDUBLOOM */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">Why Choose <span className="gradient-text">EDUBLOOM</span>?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: BookOpen, title: '500+ Free Courses', desc: 'Learn from industry professionals at no cost' },
              { icon: Award, title: 'Premium Certification', desc: 'Advanced courses with professional certification' },
              { icon: Shield, title: 'Secure Payments', desc: 'Multiple payment options with bank details protection' },
              { icon: Bot, title: 'AI Assistance', desc: 'Get instant help from our AI-powered chatbot' },
              { icon: GraduationCap, title: 'Expert Instructors', desc: 'Learn from top educators and industry experts' },
              { icon: Star, title: 'Structured Learning', desc: 'Well-organized curriculum with progress tracking' },
            ].map((item, i) => (
              <div key={i} className="glass-strong rounded-2xl p-6 hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/25">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Premium Courses */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-4 text-gray-900 dark:text-white">Featured <span className="gradient-text">Premium Courses</span></h2>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto">Explore our top-rated premium courses taught by industry experts</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 6).map((course: any) => (
              <div key={course.id} className="glass-strong rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-300 group">
                <div className="relative h-48 bg-gradient-to-br from-indigo-500 to-purple-600 overflow-hidden">
                  <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(course.title)}&background=6366f1&color=fff&size=400&font-size=0.25`; }} />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {course.isPremium ? <span className="px-2.5 py-1 bg-amber-500 text-white text-xs font-bold rounded-lg shadow">PREMIUM</span> : <span className="px-2.5 py-1 bg-green-500 text-white text-xs font-bold rounded-lg shadow">FREE</span>}
                  </div>
                  <div className="absolute top-3 right-3"><span className="px-2.5 py-1 bg-black/50 backdrop-blur text-white text-xs font-medium rounded-lg">{course.totalLessons} Lessons</span></div>
                </div>
                <div className="p-5">
                  <span className="inline-block px-2.5 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium rounded-lg mb-3">{course.subcategory || course.category}</span>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">{course.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 mb-3"><GraduationCap className="w-3.5 h-3.5" /> {course.instructor}</p>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center gap-0.5">{Array.from({ length: 5 }).map((_, i) => (<Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(course.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />))}</div>
                    <span className="text-xs text-gray-500">{course.level}</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div>{course.isPremium ? <div><span className="text-lg font-bold text-gray-900 dark:text-white">&#8377;{course.price}</span><span className="text-xs text-gray-500 ml-1">+18% GST</span></div> : <span className="text-lg font-bold text-green-600">Free</span>}</div>
                    <div className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3.5 h-3.5" /> {course.duration}</div>
                  </div>
                  <Link href={`/courses/${course.id}`} className="mt-4 w-full block text-center py-2.5 rounded-xl text-sm font-medium gradient-btn">{course.isPremium ? 'Buy Now' : 'Enroll Free'}</Link>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10"><Link href="/courses/premium" className="inline-block px-8 py-3 rounded-xl font-medium gradient-btn">View All Premium Courses</Link></div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-r from-indigo-500 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Users, value: '100,000+', label: 'Active Learners' },
              { icon: BookOpen, value: '500+', label: 'Courses' },
              { icon: GraduationCap, value: '200+', label: 'Expert Instructors' },
              { icon: Award, value: '50,000+', label: 'Certificates Issued' },
            ].map((stat, i) => (
              <div key={i} className="text-white">
                <stat.icon className="w-8 h-8 mx-auto mb-2 opacity-80" />
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-white/70 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
