'use client';
import { GraduationCap, Target, Heart, Lightbulb, Users, BookOpen, Award, Globe } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">About EDUBLOOM</h1>
          <p className="text-xl text-indigo-100 max-w-2xl mx-auto">Empowering learners worldwide with structured, accessible, and high-quality education</p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Our <span className="gradient-text">Mission</span></h2>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                At EDUBLOOM, we believe that quality education should be accessible to everyone, everywhere. Our platform bridges the gap between learners and world-class instructors, providing structured courses that help you master new skills at your own pace.
              </p>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                With over 500 courses across programming, web development, data science, aptitude, and soft skills, we offer a comprehensive learning experience enhanced by AI-powered assistance and interactive quizzes.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Target, title: 'Focused Learning', desc: 'Structured curriculum designed for maximum impact' },
                { icon: Heart, title: 'Student First', desc: 'Every decision centers around learner success' },
                { icon: Lightbulb, title: 'Innovation', desc: 'AI-powered tools to enhance your experience' },
                { icon: Globe, title: 'Global Access', desc: 'Learn from anywhere, anytime on any device' },
              ].map((item, i) => (
                <div key={i} className="glass-strong rounded-2xl p-5 hover:shadow-lg transition-all">
                  <item.icon className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Users, value: '100,000+', label: 'Active Learners' },
              { icon: BookOpen, value: '500+', label: 'Courses' },
              { icon: GraduationCap, value: '200+', label: 'Expert Instructors' },
              { icon: Award, value: '50,000+', label: 'Certificates' },
            ].map((stat, i) => (
              <div key={i} className="glass-strong rounded-2xl p-6">
                <stat.icon className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mx-auto mb-3" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-12">What Sets Us <span className="gradient-text">Apart</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'YouTube-Powered Learning', desc: 'Access curated video content from top educators on YouTube, organized into structured learning paths.' },
              { title: 'AI Learning Assistant', desc: 'Get instant help from our AI chatbot - ask questions, get explanations, and receive personalized course recommendations.' },
              { title: 'Interactive Quizzes', desc: 'Test your knowledge after each lesson with MCQs featuring instant feedback, explanations, and score tracking.' },
            ].map((item, i) => (
              <div key={i} className="glass-strong rounded-2xl p-8 hover:shadow-xl transition-all">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
