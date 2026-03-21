import { NextRequest, NextResponse } from 'next/server';

// AI Chatbot - uses a built-in response system
// Can be upgraded to use OpenAI API by setting OPENAI_API_KEY env var
const knowledgeBase: Record<string, string[]> = {
  greeting: [
    "Hello! Welcome to EDUBLOOM! I'm your AI learning assistant. How can I help you today?",
    "Hi there! I'm EduBot, your personal learning companion. What would you like to learn about?",
    "Welcome! I'm here to help you with your learning journey at EDUBLOOM. Ask me anything!",
  ],
  courses: [
    "We have 500+ courses across Programming, Web Development, Data Science, Aptitude, and Soft Skills. You can browse them from the 'Free Courses' or 'Premium Courses' sections.",
    "Our courses cover Python, Java, JavaScript, React, Machine Learning, and much more! Each course includes video lessons, quizzes, and progress tracking.",
    "Looking for a specific course? Try using the search feature to find courses by topic, instructor, or category.",
  ],
  python: [
    "Python is a versatile programming language great for beginners. We have comprehensive Python courses covering basics to advanced topics like data science and machine learning.",
    "To start with Python, I recommend our 'Complete Python Masterclass' course. It covers variables, data types, loops, functions, OOP, and more!",
    "Python is used in web development (Django, Flask), data science (Pandas, NumPy), AI/ML (TensorFlow, PyTorch), and automation.",
  ],
  javascript: [
    "JavaScript is the language of the web! We have courses covering vanilla JS, React, Node.js, and full-stack development.",
    "Start with our JavaScript fundamentals course, then move on to React or Node.js. Our courses include hands-on projects!",
    "JavaScript is essential for frontend development and is increasingly used for backend (Node.js), mobile (React Native), and desktop apps (Electron).",
  ],
  java: [
    "Java is one of the most popular programming languages. We have courses covering Core Java, Spring Boot, Android development, and enterprise applications.",
    "Our Java courses are designed for all levels - from beginners learning syntax to advanced developers building enterprise applications.",
  ],
  webdev: [
    "Web development involves building websites and web applications. We cover HTML, CSS, JavaScript, React, Angular, Vue.js, Node.js, and more!",
    "Full-stack web development combines frontend (what users see) and backend (server-side logic). Our courses cover both aspects comprehensively.",
  ],
  ml: [
    "Machine Learning is a branch of AI that enables systems to learn from data. We have courses on supervised learning, deep learning, NLP, and computer vision.",
    "To start with ML, learn Python first, then move to libraries like scikit-learn, TensorFlow, and PyTorch. Our courses guide you through this journey!",
  ],
  quiz: [
    "After each lesson, you'll get a quiz to test your understanding. Quizzes include MCQs with instant feedback and explanations.",
    "Quizzes help reinforce your learning. You'll receive a score after each attempt, and you can retake them to improve!",
  ],
  certificate: [
    "Complete all lessons in a course to earn a certificate! Certificates are automatically generated when you finish 100% of the course content.",
    "Your certificates are available in the Dashboard. They prove your completion and can be shared professionally.",
  ],
  progress: [
    "Your learning progress is tracked automatically. Visit your Dashboard to see enrolled courses, completed lessons, and overall progress percentage.",
    "Progress is calculated as: (Completed Lessons / Total Lessons) × 100. Keep watching and completing quizzes to increase your progress!",
  ],
  help: [
    "I can help you with: finding courses, understanding topics, explaining programming concepts, suggesting learning paths, and answering general questions about EDUBLOOM.",
    "Need help? Here are some things you can ask me:\n- Recommend a course\n- Explain a programming concept\n- How to track progress\n- About certificates\n- Course categories available",
  ],
  default: [
    "That's a great question! While I may not have a specific answer right now, I recommend checking our course catalog for detailed learning materials on this topic.",
    "I appreciate your curiosity! Let me suggest exploring our courses - they cover a wide range of topics with video lessons and quizzes.",
    "Thanks for asking! For more detailed information, I recommend browsing our course sections or reaching out through the Contact page.",
  ],
};

function getAIResponse(message: string): string {
  const lower = message.toLowerCase();

  if (lower.match(/\b(hi|hello|hey|greetings|good morning|good evening)\b/)) {
    return pickRandom(knowledgeBase.greeting);
  }
  if (lower.match(/\b(course|courses|learn|study|tutorial)\b/)) {
    return pickRandom(knowledgeBase.courses);
  }
  if (lower.match(/\b(python|django|flask|pandas|numpy)\b/)) {
    return pickRandom(knowledgeBase.python);
  }
  if (lower.match(/\b(javascript|js|react|node|angular|vue|next)\b/)) {
    return pickRandom(knowledgeBase.javascript);
  }
  if (lower.match(/\b(java|spring|android|kotlin)\b/)) {
    return pickRandom(knowledgeBase.java);
  }
  if (lower.match(/\b(web dev|html|css|frontend|backend|full.?stack)\b/)) {
    return pickRandom(knowledgeBase.webdev);
  }
  if (lower.match(/\b(machine learning|ml|ai|deep learning|neural|tensorflow|pytorch|data science)\b/)) {
    return pickRandom(knowledgeBase.ml);
  }
  if (lower.match(/\b(quiz|test|exam|assessment)\b/)) {
    return pickRandom(knowledgeBase.quiz);
  }
  if (lower.match(/\b(certificate|certification|credential)\b/)) {
    return pickRandom(knowledgeBase.certificate);
  }
  if (lower.match(/\b(progress|track|dashboard|stats)\b/)) {
    return pickRandom(knowledgeBase.progress);
  }
  if (lower.match(/\b(help|support|guide|assist)\b/)) {
    return pickRandom(knowledgeBase.help);
  }

  return pickRandom(knowledgeBase.default);
}

function pickRandom(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Check if OpenAI API key is available
    if (process.env.OPENAI_API_KEY) {
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              {
                role: 'system',
                content: 'You are EduBot, a helpful AI assistant for EDUBLOOM Learning Management System. Help students with their learning queries, explain concepts, recommend courses, and provide educational guidance. Be friendly, encouraging, and informative.',
              },
              { role: 'user', content: message },
            ],
            max_tokens: 500,
            temperature: 0.7,
          }),
        });

        const data = await response.json();
        if (data.choices?.[0]?.message?.content) {
          return NextResponse.json({ reply: data.choices[0].message.content });
        }
      } catch {
        // Fall through to built-in response
      }
    }

    // Use built-in response system
    const reply = getAIResponse(message);
    return NextResponse.json({ reply });
  } catch (error: unknown) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
