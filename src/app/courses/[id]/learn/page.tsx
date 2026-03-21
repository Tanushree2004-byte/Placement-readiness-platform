'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Play, CheckCircle, ChevronLeft, ChevronRight, Loader2, BookOpen, Trophy, X, Check, AlertCircle } from 'lucide-react';

export default function LearnPage() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentLesson, setCurrentLesson] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizData, setQuizData] = useState<any[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<any>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [markingComplete, setMarkingComplete] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/courses/${id}/lessons`);
      if (res.status === 401) { router.push('/login'); return; }
      if (res.status === 403) { router.push(`/courses/${id}`); return; }
      const d = await res.json();
      setData(d);

      // Set initial lesson
      const allLessons = d.sections?.flatMap((s: any) => s.lessons) || [];
      if (d.lastWatchedLessonId) {
        const last = allLessons.find((l: any) => l.id === d.lastWatchedLessonId);
        if (last) { setCurrentLesson(last); } else if (allLessons.length > 0) { setCurrentLesson(allLessons[0]); }
      } else if (allLessons.length > 0) {
        setCurrentLesson(allLessons[0]);
      }
      setLoading(false);
    } catch { setLoading(false); }
  }, [id, router]);

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (user) fetchData();
  }, [user, authLoading, router, fetchData]);

  const allLessons = data?.sections?.flatMap((s: any) => s.lessons) || [];
  const currentIndex = allLessons.findIndex((l: any) => l.id === currentLesson?.id);

  const getYouTubeId = (url: string) => {
    const match = url?.match(/(?:v=|\/)([\w-]{11})/);
    return match ? match[1] : '';
  };

  const markComplete = async () => {
    if (!currentLesson) return;
    setMarkingComplete(true);
    try {
      const res = await fetch(`/api/lessons/${currentLesson.id}/progress`, { method: 'POST' });
      const result = await res.json();
      // Update local state
      setData((prev: any) => {
        if (!prev) return prev;
        const updated = { ...prev };
        updated.progress = { ...updated.progress, completed: result.completed, total: result.total, percentage: result.percentage };
        updated.sections = updated.sections.map((s: any) => ({
          ...s,
          lessons: s.lessons.map((l: any) => l.id === currentLesson.id ? { ...l, completed: true } : l),
        }));
        return updated;
      });
      // Load quiz
      loadQuiz();
    } catch { /* empty */ }
    setMarkingComplete(false);
  };

  const loadQuiz = async () => {
    try {
      const res = await fetch(`/api/lessons/${currentLesson.id}/quiz`);
      const d = await res.json();
      if (d.quizzes && d.quizzes.length > 0) {
        setQuizData(d.quizzes);
        setQuizAnswers({});
        setQuizResult(null);
        setShowQuiz(true);
      }
    } catch { /* empty */ }
  };

  const submitQuiz = async () => {
    setQuizLoading(true);
    const answers = quizData.map(q => ({ quizId: q.id, selectedAnswer: quizAnswers[q.id] ?? -1 }));
    try {
      const res = await fetch(`/api/lessons/${currentLesson.id}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const result = await res.json();
      setQuizResult(result);
    } catch { /* empty */ }
    setQuizLoading(false);
  };

  const goToLesson = (lesson: any) => {
    setCurrentLesson(lesson);
    setShowQuiz(false);
    setQuizResult(null);
    setQuizData([]);
  };

  const goNext = () => {
    if (currentIndex < allLessons.length - 1) {
      goToLesson(allLessons[currentIndex + 1]);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      goToLesson(allLessons[currentIndex - 1]);
    }
  };

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;
  }

  if (!data) return null;

  const progress = data.progress || { completed: 0, total: 0, percentage: 0 };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex-shrink-0 flex flex-col fixed left-0 top-16 bottom-0 z-30 lg:relative lg:top-0`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{data.course?.title}</h2>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all" style={{ width: `${progress.percentage}%` }} />
            </div>
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{progress.percentage}%</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{progress.completed}/{progress.total} lessons completed</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {data.sections?.map((section: any) => (
            <div key={section.id}>
              <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{section.title}</p>
              </div>
              {section.lessons?.map((lesson: any) => (
                <button
                  key={lesson.id}
                  onClick={() => goToLesson(lesson)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm border-b border-gray-100 dark:border-gray-800 transition-colors ${
                    currentLesson?.id === lesson.id
                      ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border-l-4 border-l-indigo-500'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                  }`}
                >
                  {lesson.completed ? (
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Play className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm">{lesson.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{lesson.duration}</p>
                  </div>
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toggle sidebar button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden fixed top-20 left-2 z-40 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <BookOpen className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </button>

        {/* Video Player */}
        {currentLesson && !showQuiz && (
          <div className="w-full bg-black">
            <div className="max-w-5xl mx-auto">
              <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                <iframe
                  key={currentLesson.id}
                  src={`https://www.youtube.com/embed/${getYouTubeId(currentLesson.youtubeUrl)}?rel=0`}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={currentLesson.title}
                />
              </div>
            </div>
          </div>
        )}

        {/* Quiz Section */}
        {showQuiz && (
          <div className="flex-1 max-w-3xl mx-auto w-full p-6">
            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <Trophy className="w-6 h-6 text-amber-500" />
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Quiz Time!</h2>
                </div>
                <button onClick={() => { setShowQuiz(false); setQuizResult(null); }} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {!quizResult ? (
                <div className="space-y-6">
                  {quizData.map((quiz, qi) => (
                    <div key={quiz.id} className="p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                      <p className="font-medium text-gray-900 dark:text-white mb-3">Q{qi + 1}. {quiz.question}</p>
                      <div className="space-y-2">
                        {quiz.options.map((opt: string, oi: number) => (
                          <button
                            key={oi}
                            onClick={() => setQuizAnswers(prev => ({ ...prev, [quiz.id]: oi }))}
                            className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                              quizAnswers[quiz.id] === oi
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300'
                                : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300'
                            }`}
                          >
                            <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span> {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={submitQuiz}
                    disabled={quizLoading || Object.keys(quizAnswers).length < quizData.length}
                    className="w-full py-3 rounded-xl font-semibold gradient-btn disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {quizLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                    Submit Quiz
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Score */}
                  <div className={`text-center py-6 rounded-xl ${quizResult.percentage >= 70 ? 'bg-green-50 dark:bg-green-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
                    <div className="text-4xl font-bold mb-2 ${quizResult.percentage >= 70 ? 'text-green-600' : 'text-amber-600'}">
                      {quizResult.score}/{quizResult.total}
                    </div>
                    <p className="text-lg font-medium text-gray-700 dark:text-gray-300">{quizResult.percentage}% Score</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {quizResult.percentage >= 70 ? 'Great job! Keep going!' : 'Good try! Review and try again.'}
                    </p>
                  </div>

                  {/* Results */}
                  {quizResult.results?.map((r: any, i: number) => (
                    <div key={i} className={`p-4 rounded-xl border ${r.isCorrect ? 'border-green-200 dark:border-green-800 bg-green-50/50 dark:bg-green-900/10' : 'border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-900/10'}`}>
                      <div className="flex items-start gap-2 mb-2">
                        {r.isCorrect ? <Check className="w-5 h-5 text-green-500 mt-0.5" /> : <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />}
                        <p className="font-medium text-gray-900 dark:text-white text-sm">{r.question}</p>
                      </div>
                      <div className="ml-7 space-y-1">
                        {r.options.map((opt: string, oi: number) => (
                          <div key={oi} className={`text-sm py-1 ${oi === r.correctAnswer ? 'text-green-600 dark:text-green-400 font-medium' : oi === r.selectedAnswer && !r.isCorrect ? 'text-red-600 dark:text-red-400 line-through' : 'text-gray-500'}`}>
                            {String.fromCharCode(65 + oi)}. {opt}
                            {oi === r.correctAnswer && ' (Correct)'}
                          </div>
                        ))}
                        {r.explanation && <p className="text-xs text-gray-500 mt-2 italic">Explanation: {r.explanation}</p>}
                      </div>
                    </div>
                  ))}

                  <button onClick={() => { setShowQuiz(false); setQuizResult(null); goNext(); }} className="w-full py-3 rounded-xl font-semibold gradient-btn">
                    Continue to Next Lesson
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Lesson Controls */}
        {currentLesson && !showQuiz && (
          <div className="max-w-5xl mx-auto w-full p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white truncate flex-1">{currentLesson.title}</h2>
              <span className="text-sm text-gray-500 ml-4">{currentIndex + 1} / {allLessons.length}</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button onClick={goPrev} disabled={currentIndex <= 0} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-all">
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              {!currentLesson.completed && (
                <button onClick={markComplete} disabled={markingComplete} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium gradient-btn disabled:opacity-50">
                  {markingComplete ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Mark as Complete
                </button>
              )}

              {currentLesson.completed && (
                <button onClick={loadQuiz} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-amber-500 hover:bg-amber-600 text-white transition-all">
                  <Trophy className="w-4 h-4" /> Take Quiz
                </button>
              )}

              <button onClick={goNext} disabled={currentIndex >= allLessons.length - 1} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium gradient-btn disabled:opacity-50">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mt-6 p-4 glass-strong rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Course Progress</span>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{progress.percentage}%</span>
              </div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500" style={{ width: `${progress.percentage}%` }} />
              </div>
              <p className="text-xs text-gray-500 mt-2">{progress.completed} of {progress.total} lessons completed</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
