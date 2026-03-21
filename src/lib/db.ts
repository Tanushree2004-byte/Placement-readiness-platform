import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'edubloom.db');

let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeDb(db);
  }
  return db;
}

function initializeDb(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      fullName TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      gender TEXT,
      phone TEXT,
      passwordHash TEXT NOT NULL,
      avatar TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      shortDescription TEXT,
      instructor TEXT NOT NULL,
      thumbnail TEXT,
      category TEXT NOT NULL,
      subcategory TEXT DEFAULT '',
      isPremium INTEGER DEFAULT 0,
      price REAL DEFAULT 0,
      duration TEXT DEFAULT '',
      totalLessons INTEGER DEFAULT 0,
      level TEXT DEFAULT 'Beginner',
      rating REAL DEFAULT 4.5,
      studentsEnrolled INTEGER DEFAULT 0,
      whatYouLearn TEXT DEFAULT '[]',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY,
      courseId TEXT NOT NULL,
      title TEXT NOT NULL,
      orderIndex INTEGER NOT NULL,
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      sectionId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      title TEXT NOT NULL,
      orderIndex INTEGER NOT NULL,
      youtubeUrl TEXT NOT NULL,
      duration TEXT DEFAULT '',
      FOREIGN KEY (sectionId) REFERENCES sections(id),
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      enrolledAt TEXT DEFAULT (datetime('now')),
      UNIQUE(userId, courseId),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS progress (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      lessonId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      watchedAt TEXT DEFAULT (datetime('now')),
      UNIQUE(userId, lessonId),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (lessonId) REFERENCES lessons(id),
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      lessonId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      question TEXT NOT NULL,
      options TEXT NOT NULL,
      correctAnswer INTEGER NOT NULL,
      explanation TEXT DEFAULT '',
      FOREIGN KEY (lessonId) REFERENCES lessons(id),
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      quizId TEXT NOT NULL,
      selectedAnswer INTEGER NOT NULL,
      isCorrect INTEGER NOT NULL,
      attemptedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (quizId) REFERENCES quizzes(id)
    );

    CREATE TABLE IF NOT EXISTS wishlist (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      addedAt TEXT DEFAULT (datetime('now')),
      UNIQUE(userId, courseId),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      courseId TEXT NOT NULL,
      issuedAt TEXT DEFAULT (datetime('now')),
      UNIQUE(userId, courseId),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (courseId) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info',
      isRead INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );
  `);

  // Seed data if courses table is empty
  const count = database.prepare('SELECT COUNT(*) as cnt FROM courses').get() as { cnt: number };
  if (count.cnt === 0) {
    seedDatabase(database);
  }
}

function seedDatabase(database: Database.Database) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { v4: uuidv4 } = require('uuid');

  // Course categories and their data
  const coursesData = generateCourses();

  const insertCourse = database.prepare(`
    INSERT INTO courses (id, title, description, shortDescription, instructor, thumbnail, category, subcategory, isPremium, price, duration, totalLessons, level, rating, studentsEnrolled, whatYouLearn)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertSection = database.prepare(`
    INSERT INTO sections (id, courseId, title, orderIndex)
    VALUES (?, ?, ?, ?)
  `);

  const insertLesson = database.prepare(`
    INSERT INTO lessons (id, sectionId, courseId, title, orderIndex, youtubeUrl, duration)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const insertQuiz = database.prepare(`
    INSERT INTO quizzes (id, lessonId, courseId, question, options, correctAnswer, explanation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = database.transaction(() => {
    for (const course of coursesData) {
      const courseId = uuidv4();
      insertCourse.run(
        courseId, course.title, course.description, course.shortDescription,
        course.instructor, course.thumbnail, course.category, course.subcategory,
        course.isPremium ? 1 : 0, course.price, course.duration,
        course.totalLessons, course.level, course.rating, course.studentsEnrolled,
        JSON.stringify(course.whatYouLearn)
      );

      for (let si = 0; si < course.sections.length; si++) {
        const section = course.sections[si];
        const sectionId = uuidv4();
        insertSection.run(sectionId, courseId, section.title, si + 1);

        for (let li = 0; li < section.lessons.length; li++) {
          const lesson = section.lessons[li];
          const lessonId = uuidv4();
          insertLesson.run(lessonId, sectionId, courseId, lesson.title, li + 1, lesson.youtubeUrl, lesson.duration);

          // Add quiz for each lesson
          if (lesson.quiz) {
            for (const q of lesson.quiz) {
              insertQuiz.run(uuidv4(), lessonId, courseId, q.question, JSON.stringify(q.options), q.correctAnswer, q.explanation);
            }
          }
        }
      }
    }
  });

  transaction();
}

function generateCourses() {
  const youtubeVideos = {
    python: [
      'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
      'https://www.youtube.com/watch?v=rfscVS0vtbw',
      'https://www.youtube.com/watch?v=kqtD5dpn9C8',
      'https://www.youtube.com/watch?v=eWRfhZUzrAc',
      'https://www.youtube.com/watch?v=HGOBQPFzWKo',
    ],
    java: [
      'https://www.youtube.com/watch?v=eIrMbAQSU34',
      'https://www.youtube.com/watch?v=grEKMHGYyns',
      'https://www.youtube.com/watch?v=xk4_1vDrzzo',
      'https://www.youtube.com/watch?v=GoXwIVyNvX0',
      'https://www.youtube.com/watch?v=hBh_CC5y8-s',
    ],
    webdev: [
      'https://www.youtube.com/watch?v=UB1O30fR-EE',
      'https://www.youtube.com/watch?v=PkZNo7MFNFg',
      'https://www.youtube.com/watch?v=w7ejDZ8SWv8',
      'https://www.youtube.com/watch?v=Ke90Tje7VS0',
      'https://www.youtube.com/watch?v=0riHps91AzE',
    ],
    ml: [
      'https://www.youtube.com/watch?v=GwIo3gDZCVQ',
      'https://www.youtube.com/watch?v=7eh4d6sabA0',
      'https://www.youtube.com/watch?v=JcI5Vnw0b2c',
      'https://www.youtube.com/watch?v=i_LwzRVP7bg',
      'https://www.youtube.com/watch?v=PPLop4L2eGk',
    ],
    general: [
      'https://www.youtube.com/watch?v=pEfrdAtAmqk',
      'https://www.youtube.com/watch?v=salY_Sm6mv4',
      'https://www.youtube.com/watch?v=8jLOx1hD3_o',
      'https://www.youtube.com/watch?v=ysEN5RaKOlA',
      'https://www.youtube.com/watch?v=PHe0bXAIuk0',
    ],
  };

  const thumbnails = {
    python: 'https://img.youtube.com/vi/_uQrJ0TkZlc/maxresdefault.jpg',
    java: 'https://img.youtube.com/vi/eIrMbAQSU34/maxresdefault.jpg',
    javascript: 'https://img.youtube.com/vi/PkZNo7MFNFg/maxresdefault.jpg',
    webdev: 'https://img.youtube.com/vi/UB1O30fR-EE/maxresdefault.jpg',
    react: 'https://img.youtube.com/vi/w7ejDZ8SWv8/maxresdefault.jpg',
    ml: 'https://img.youtube.com/vi/GwIo3gDZCVQ/maxresdefault.jpg',
    datascience: 'https://img.youtube.com/vi/JcI5Vnw0b2c/maxresdefault.jpg',
    css: 'https://img.youtube.com/vi/0riHps91AzE/maxresdefault.jpg',
    nodejs: 'https://img.youtube.com/vi/Ke90Tje7VS0/maxresdefault.jpg',
    general: 'https://img.youtube.com/vi/pEfrdAtAmqk/maxresdefault.jpg',
  };

  const categories = [
    {
      name: 'Programming',
      subcategories: ['Python', 'Java', 'C++', 'C', 'JavaScript', 'TypeScript', 'Go', 'Rust', 'Ruby', 'Swift', 'Kotlin', 'PHP', 'R', 'Scala', 'Perl'],
      instructors: ['Shradha Khapra', 'Abdul Bari', 'Hitesh Choudhary', 'Telusko', 'CodeWithHarry', 'Traversy Media', 'Programming with Mosh', 'freeCodeCamp', 'Academind', 'The Net Ninja'],
    },
    {
      name: 'Web Development',
      subcategories: ['HTML & CSS', 'React', 'Angular', 'Vue.js', 'Next.js', 'Node.js', 'Express.js', 'Django', 'Flask', 'Full Stack', 'Frontend', 'Backend', 'WordPress', 'Tailwind CSS', 'Bootstrap'],
      instructors: ['Apna College', 'Traversy Media', 'Academind', 'The Net Ninja', 'Web Dev Simplified', 'Fireship', 'Kevin Powell', 'Codevolution', 'JavaScript Mastery', 'Clever Programmer'],
    },
    {
      name: 'Data Science & ML',
      subcategories: ['Machine Learning', 'Deep Learning', 'Data Analysis', 'NLP', 'Computer Vision', 'TensorFlow', 'PyTorch', 'Pandas', 'NumPy', 'Statistics', 'Big Data', 'Data Visualization', 'AI Fundamentals', 'Neural Networks', 'Reinforcement Learning'],
      instructors: ['Intellipaat', 'Krish Naik', 'Sentdex', 'StatQuest', 'Andrew Ng', '3Blue1Brown', 'Data School', 'Simplilearn', 'Edureka', 'Great Learning'],
    },
    {
      name: 'Aptitude',
      subcategories: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation', 'Puzzle Solving', 'Number System', 'Algebra', 'Geometry', 'Probability', 'Time & Work'],
      instructors: ['Unacademy', 'CareerRide', 'IndiaBix', 'Placement Guru', 'Aptitude Academy', 'Smart Keeda', 'Testbook', 'Gradeup', 'BYJU\'S', 'Vedantu'],
    },
    {
      name: 'Soft Skills',
      subcategories: ['Communication', 'Leadership', 'Time Management', 'Public Speaking', 'Teamwork', 'Problem Solving', 'Critical Thinking', 'Emotional Intelligence', 'Networking', 'Interview Prep'],
      instructors: ['TED-Ed', 'Coursera', 'LinkedIn Learning', 'Skillshare', 'Brian Tracy', 'Dale Carnegie', 'Tony Robbins', 'Simon Sinek', 'Brendon Burchard', 'Jim Rohn Academy'],
    },
    {
      name: 'Mobile Development',
      subcategories: ['Android', 'iOS', 'React Native', 'Flutter', 'Kotlin', 'Swift', 'Xamarin', 'Ionic', 'PWA', 'App Design'],
      instructors: ['Philipp Lackner', 'London App Brewery', 'Coding With Mitch', 'Academind', 'Reso Coder', 'Flutter Mapp', 'iOS Academy', 'Sean Allen', 'Hacking With Swift', 'Android Developers'],
    },
    {
      name: 'Database',
      subcategories: ['SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Firebase', 'Oracle', 'SQLite', 'Cassandra', 'DynamoDB'],
      instructors: ['Bro Code', 'freeCodeCamp', 'Programming with Mosh', 'Traversy Media', 'Academind', 'Web Dev Simplified', 'Fireship', 'Tech With Tim', 'Derek Banas', 'Caleb Curry'],
    },
    {
      name: 'DevOps & Cloud',
      subcategories: ['AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'CI/CD', 'Linux', 'Git', 'Terraform', 'Jenkins'],
      instructors: ['TechWorld with Nana', 'Stephane Maarek', 'KodeKloud', 'Simplilearn', 'Edureka', 'A Cloud Guru', 'Linux Academy', 'DevOps Directive', 'Cloud With Raj', 'Mumshad Mannambeth'],
    },
    {
      name: 'Cybersecurity',
      subcategories: ['Ethical Hacking', 'Network Security', 'Cryptography', 'Penetration Testing', 'SOC', 'Malware Analysis', 'Web Security', 'Cloud Security', 'OSINT', 'Forensics'],
      instructors: ['NetworkChuck', 'David Bombal', 'John Hammond', 'The Cyber Mentor', 'HackerSploit', 'Professor Messer', 'Cybrary', 'Null Byte', 'LiveOverflow', 'IppSec'],
    },
    {
      name: 'Design',
      subcategories: ['UI/UX', 'Figma', 'Adobe XD', 'Photoshop', 'Illustrator', 'Graphic Design', 'Web Design', 'Motion Graphics', 'Brand Design', 'Typography'],
      instructors: ['DesignCourse', 'Flux Academy', 'CharliMarieTV', 'Jesse Showalter', 'Envato Tuts+', 'The Futur', 'Satori Graphics', 'Piximperfect', 'Dansky', 'Will Paterson'],
    },
  ];

  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const durations = ['4 weeks', '6 weeks', '8 weeks', '10 weeks', '12 weeks', '16 weeks', '20 weeks', '24 weeks'];

  const courses: any[] = [];
  for (const category of categories) {
    for (const subcategory of category.subcategories) {
      // Generate multiple courses per subcategory
      const numCourses = Math.floor(Math.random() * 3) + 2; // 2-4 courses per subcategory
      for (let c = 0; c < numCourses; c++) {
        const isPremium = Math.random() > 0.5;
        const level = levels[Math.floor(Math.random() * levels.length)];
        const instructor = category.instructors[Math.floor(Math.random() * category.instructors.length)];
        const duration = durations[Math.floor(Math.random() * durations.length)];
        const lessonCount = Math.floor(Math.random() * 30) + 10;
        const rating = (Math.random() * 1.5 + 3.5).toFixed(1);
        const students = Math.floor(Math.random() * 50000) + 1000;
        const price = isPremium ? [2999, 3999, 4999, 5999, 6999, 7999, 8999][Math.floor(Math.random() * 7)] : 0;

        const videoKey = category.name === 'Programming'
          ? (subcategory.includes('Python') ? 'python' : subcategory.includes('Java') ? 'java' : 'general')
          : category.name === 'Web Development' ? 'webdev'
          : category.name === 'Data Science & ML' ? 'ml'
          : 'general';

        const videoSet = youtubeVideos[videoKey as keyof typeof youtubeVideos] || youtubeVideos.general;
        const thumb = thumbnails[videoKey as keyof typeof thumbnails] || thumbnails.general;

        const courseTitles = [
          `Complete ${subcategory} Masterclass`,
          `${subcategory} for ${level}s`,
          `${subcategory} Bootcamp ${new Date().getFullYear()}`,
          `Professional ${subcategory} Development`,
          `Learn ${subcategory} from Scratch`,
        ];

        const title = courseTitles[c % courseTitles.length];

        const sections = [];
        let globalLessonIndex = 0;
        const numSections = Math.min(Math.floor(lessonCount / 3) + 1, 8);

        for (let s = 0; s < numSections; s++) {
          const sectionLessons = [];
          const lessonsInSection = Math.min(Math.floor(Math.random() * 4) + 2, lessonCount - globalLessonIndex);

          for (let l = 0; l < lessonsInSection && globalLessonIndex < lessonCount; l++) {
            globalLessonIndex++;
            sectionLessons.push({
              title: `${subcategory} - Lesson ${globalLessonIndex}: Topic ${globalLessonIndex}`,
              youtubeUrl: videoSet[globalLessonIndex % videoSet.length],
              duration: `${Math.floor(Math.random() * 30) + 10} min`,
              quiz: [{
                question: `What is a key concept in ${subcategory} lesson ${globalLessonIndex}?`,
                options: [
                  `Understanding fundamentals of ${subcategory}`,
                  `Advanced ${subcategory} patterns`,
                  `${subcategory} best practices`,
                  `${subcategory} optimization techniques`
                ],
                correctAnswer: 0,
                explanation: `The fundamental concepts are the building blocks of ${subcategory} development.`
              }, {
                question: `Which approach is recommended for ${subcategory}?`,
                options: [
                  'Modular architecture',
                  'Monolithic approach',
                  'No structure needed',
                  'Random coding'
                ],
                correctAnswer: 0,
                explanation: 'Modular architecture promotes maintainability and scalability.'
              }]
            });
          }

          sections.push({
            title: `Section ${s + 1}: ${subcategory} ${['Fundamentals', 'Core Concepts', 'Advanced Topics', 'Practical Applications', 'Projects', 'Best Practices', 'Deep Dive', 'Mastery'][s % 8]}`,
            lessons: sectionLessons,
          });
        }

        courses.push({
          title,
          description: `Master ${subcategory} with this comprehensive ${level.toLowerCase()}-level course. Learn from industry expert ${instructor} through hands-on projects and real-world applications. This course covers everything from basic concepts to advanced techniques in ${subcategory}, preparing you for professional development and career growth in ${category.name}.`,
          shortDescription: `Learn ${subcategory} from ${instructor}. ${level} level course with ${lessonCount} lessons.`,
          instructor,
          thumbnail: thumb,
          category: category.name,
          subcategory,
          isPremium,
          price,
          duration,
          totalLessons: lessonCount,
          level,
          rating: parseFloat(rating as string),
          studentsEnrolled: students,
          whatYouLearn: [
            `Core ${subcategory} concepts and principles`,
            `Hands-on projects with ${subcategory}`,
            `${level} ${subcategory} techniques`,
            `Industry best practices for ${subcategory}`,
            `Build real-world ${subcategory} applications`,
          ],
          sections,
        });
      }
    }
  }

  return courses;
}

export default getDb;
