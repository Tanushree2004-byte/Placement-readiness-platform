const CATEGORY_DEFINITIONS = {
  languages: {
    label: 'Languages',
    skills: [
      { name: 'Java', patterns: ['java'] },
      { name: 'Python', patterns: ['python'] },
      { name: 'JavaScript', patterns: ['javascript', 'js '] },
      { name: 'TypeScript', patterns: ['typescript', 'ts '] },
      { name: 'C++', patterns: ['c++'] },
      { name: 'C#', patterns: ['c#'] },
      { name: 'C', patterns: [' c ', ' c,', '(c)'] },
      { name: 'Go', patterns: [' golang', ' go '] },
    ],
  },
  web: {
    label: 'Web',
    skills: [
      { name: 'React', patterns: ['react'] },
      {
        name: 'Node.js',
        patterns: ['node.js', 'nodejs', 'node js'],
      },
      { name: 'HTML', patterns: ['html'] },
      { name: 'CSS', patterns: [' css'] },
      { name: 'Express', patterns: ['express'] },
      { name: 'REST', patterns: ['rest api', 'restful'] },
      { name: 'GraphQL', patterns: ['graphql'] },
    ],
  },
  data: {
    label: 'Data',
    skills: [
      { name: 'SQL', patterns: [' sql'] },
      { name: 'MongoDB', patterns: ['mongodb', 'mongo db'] },
      { name: 'PostgreSQL', patterns: ['postgresql', 'postgres'] },
      { name: 'MySQL', patterns: ['mysql'] },
      { name: 'Redis', patterns: ['redis'] },
    ],
  },
  cloud: {
    label: 'Cloud / DevOps',
    skills: [
      { name: 'AWS', patterns: ['aws'] },
      { name: 'Azure', patterns: ['azure'] },
      { name: 'GCP', patterns: ['gcp', 'google cloud'] },
      { name: 'Kubernetes', patterns: ['kubernetes', 'k8s'] },
      { name: 'CI/CD', patterns: ['ci/cd', 'ci cd', 'continuous integration'] },
      { name: 'Linux', patterns: ['linux'] },
      { name: 'Docker', patterns: ['docker'] },
    ],
  },
  tools: {
    label: 'Tools',
    skills: [{ name: 'Git', patterns: [' git'] }],
  },
  coreCS: {
    label: 'Core CS',
    skills: [
      { name: 'DSA', patterns: [' dsa', 'data structures', 'algorithms'] },
      { name: 'OOPS', patterns: ['oops', 'object oriented'] },
      { name: 'OS', patterns: ['operating system', ' os '] },
      { name: 'DBMS', patterns: ['dbms'] },
      { name: 'Networks', patterns: ['computer networks', 'networking'] },
    ],
  },
  testing: {
    label: 'Testing',
    skills: [
      { name: 'Selenium', patterns: ['selenium'] },
      { name: 'Cypress', patterns: ['cypress'] },
      { name: 'Playwright', patterns: ['playwright'] },
      { name: 'JUnit', patterns: ['junit'] },
      { name: 'PyTest', patterns: ['pytest'] },
    ],
  },
}

export function extractSkillsFromJd(jdText) {
  const text = (jdText || '').toLowerCase()
  const byCategory = {}
  let totalSkills = 0

  for (const [key, def] of Object.entries(CATEGORY_DEFINITIONS)) {
    const set = new Set()
    def.skills.forEach((skill) => {
      const found = skill.patterns.some((pattern) => text.includes(pattern))
      if (found) {
        set.add(skill.name)
      }
    })
    byCategory[key] = Array.from(set)
    totalSkills += byCategory[key].length
  }

  // Ensure all expected keys exist
  const expectedKeys = [
    'coreCS',
    'languages',
    'web',
    'data',
    'cloud',
    'testing',
    'tools',
  ]
  expectedKeys.forEach((k) => {
    if (!Array.isArray(byCategory[k])) {
      byCategory[k] = []
    }
  })

  if (totalSkills === 0) {
    byCategory.coreCS = []
    byCategory.languages = []
    byCategory.web = []
    byCategory.data = []
    byCategory.cloud = []
    byCategory.testing = []
    byCategory.tools = []
    byCategory.other = [
      'Communication',
      'Problem solving',
      'Basic coding',
      'Projects',
    ]
    totalSkills = byCategory.other.length
  } else if (!Array.isArray(byCategory.other)) {
    byCategory.other = []
  }

  const groupedSkills = {
    Languages: byCategory.languages,
    Web: byCategory.web,
    Data: byCategory.data,
    Tools: byCategory.tools,
    'Core CS': byCategory.coreCS,
    Cloud: byCategory.cloud,
    Testing: byCategory.testing,
    Other: byCategory.other,
  }

  return {
    extractedSkills: byCategory,
    groupedSkills,
    hasAtLeastOneSkill: true,
    totalSkills,
  }
}

export function computeReadinessScore({
  extractedSkills,
  totalSkills,
  company,
  role,
  jdText,
}) {
  const categories = ['languages', 'web', 'data', 'tools', 'coreCS', 'cloud', 'testing']
  const covered = categories.filter(
    (key) => Array.isArray(extractedSkills[key]) && extractedSkills[key].length > 0,
  ).length

  // Skill coverage: percentage of categories with at least one skill (0–40)
  const coverageFraction = categories.length ? covered / categories.length : 0
  const coverageScore = coverageFraction * 40

  // Difficulty: JD length + presence of advanced stack terms (0–20)
  const text = jdText || ''
  const lengthScore = Math.min(text.length / 1200, 1) * 10
  const advancedPatterns = [
    'distributed',
    'microservices',
    'kubernetes',
    'aws',
    'system design',
    'scalability',
    'high throughput',
  ]
  const lower = text.toLowerCase()
  let advancedCount = 0
  advancedPatterns.forEach((p) => {
    if (lower.includes(p)) advancedCount += 1
  })
  const difficultyScore = lengthScore + Math.min(advancedCount, 5) * 2

  // Question readiness: more distinct skills => higher (0–20)
  const questionScore = Math.min(totalSkills, 10) / 10 * 20

  // Completeness: ratio of detected skills to the catalog (0–20)
  const catalogSize = Object.values(CATEGORY_DEFINITIONS).reduce(
    (acc, def) => acc + def.skills.length,
    0,
  )
  const completenessScore =
    catalogSize > 0 ? Math.min(totalSkills / catalogSize, 1) * 20 : 0

  const raw =
    coverageScore + difficultyScore + questionScore + completenessScore
  const score = Math.max(0, Math.min(Math.round(raw), 100))

  let label = 'Needs Improvement'
  if (score >= 86) label = 'Interview Ready'
  else if (score >= 71) label = 'Strong'
  else if (score >= 41) label = 'Moderate'

  return { score, label }
}

export function buildRoundChecklist(detectedSkills) {
  const hasCategory = (key) =>
    Array.isArray(detectedSkills[key]) && detectedSkills[key].length > 0

  const checklist = {
    round1: [],
    round2: [],
    round3: [],
    round4: [],
  }

  // Round 1: Aptitude / Basics
  checklist.round1.push(
    'Revise basic aptitude topics (percentages, ratios, probability).',
    'Practice timed logical reasoning sets (20–30 minutes).',
    'Refresh fundamental CS concepts at a high level (data types, control flow).',
  )
  if (hasCategory('coreCS')) {
    checklist.round1.push(
      'Skim through summaries of DBMS, OS, and Networks once.',
    )
  }

  // Round 2: DSA + Core CS
  if (hasCategory('coreCS')) {
    checklist.round2.push(
      'Prepare concise notes for DSA, OOP, DBMS, OS, and Networks.',
      'Solve at least 3 coding problems for arrays, strings, and hash maps.',
    )
  } else {
    checklist.round2.push(
      'Revise fundamental data structures: arrays, strings, stacks, queues.',
    )
  }
  if (hasCategory('languages')) {
    checklist.round2.push(
      'Implement 2–3 classic DSA problems in your primary language.',
    )
  }
  if (hasCategory('data')) {
    checklist.round2.push(
      'Practice writing SQL queries with joins, group by, and indexing scenarios.',
    )
  }

  // Round 3: Tech interview (projects + stack)
  checklist.round3.push(
    'Prepare 2–3 key projects with clear problem, approach, and impact story.',
  )
  if (hasCategory('web')) {
    checklist.round3.push(
      'Be ready to walk through your frontend/backend stack (React/Node/REST).',
    )
  }
  if (hasCategory('cloud')) {
    checklist.round3.push(
      'Revise how your projects use cloud, containers, or CI/CD if applicable.',
    )
  }
  if (hasCategory('testing')) {
    checklist.round3.push(
      'Prepare examples of how you wrote or interpreted automated tests.',
    )
  }

  // Round 4: Managerial / HR
  checklist.round4.push(
    'Prepare 5–7 behavioral stories using the STAR format.',
    'Be ready to explain resume choices and role fit concisely.',
  )
  if (hasCategory('communication')) {
    // Derived from soft skills; we do not have explicit "Communication" category,
    // but we can still emphasize it generally.
    checklist.round4.push(
      'Practice answering common HR questions out loud to refine clarity.',
    )
  } else {
    checklist.round4.push(
      'Schedule at least one mock HR-style discussion with a friend or mentor.',
    )
  }

  return checklist
}

export function buildSevenDayPlan(detectedSkills) {
  const hasWeb = Array.isArray(detectedSkills.web) && detectedSkills.web.length > 0
  const hasData = Array.isArray(detectedSkills.data) && detectedSkills.data.length > 0
  const hasCloud =
    Array.isArray(detectedSkills.cloud) && detectedSkills.cloud.length > 0

  return [
    {
      day: 'Day 1',
      focus:
        'Basics and Core CS foundations (high-level revision of key subjects).',
    },
    {
      day: 'Day 2',
      focus:
        'Deepen Core CS understanding with short notes and quick concept checks.',
    },
    {
      day: 'Day 3',
      focus:
        'DSA practice focused on arrays, strings, and hash maps using your primary language.',
    },
    {
      day: 'Day 4',
      focus:
        'DSA practice for trees, graphs, and dynamic programming with timed sessions.',
    },
    {
      day: 'Day 5',
      focus: [
        'Align projects and resume with the role and company expectations.',
        hasWeb
          ? 'Review your React / web stack (components, state, API integration).'
          : null,
        hasData ? 'Revise SQL and data storage decisions in your projects.' : null,
        hasCloud
          ? 'Map how your projects would deploy on cloud or containers.'
          : null,
      ]
        .filter(Boolean)
        .join(' '),
    },
    {
      day: 'Day 6',
      focus:
        'Mock interview questions: mix technical (DSA, stack) and behavioral scenarios.',
    },
    {
      day: 'Day 7',
      focus:
        'Revision day: focus on weak areas spotted during the week and do a light full review.',
    },
  ]
}

export function buildQuestions(extractedSkills) {
  const technicalDeep = []
  const scenarioBased = []
  const codingBased = []
  const behavioral = []

  const has = (cat, skill) =>
    Array.isArray(extractedSkills[cat]) &&
    extractedSkills[cat].some(
      (s) => s.toLowerCase() === skill.toLowerCase(),
    )

  // Technical deep
  if (has('coreCS', 'DSA')) {
    technicalDeep.push(
      'Walk through how you would compare different time and space complexities for a feature you recently built.',
      'How would you optimize search and insert operations for a dataset that grows continuously over time?',
    )
  }
  if (has('data', 'SQL')) {
    technicalDeep.push(
      'Explain how indexing works in SQL and how it affects read and write performance.',
    )
  }
  if (has('web', 'React')) {
    technicalDeep.push(
      'Compare different approaches to state management in React for a medium-sized application.',
    )
  }
  if (has('tools', 'Docker')) {
    technicalDeep.push(
      'Describe how you would structure Docker images for a multi-service application.',
    )
  }

  // Scenario-based
  if (has('web', 'React') && has('data', 'SQL')) {
    scenarioBased.push(
      'Your React frontend is slow when rendering data from SQL queries. How would you investigate and address this?',
    )
  }
  if (has('tools', 'Git')) {
    scenarioBased.push(
      'You and a teammate both modified the same file and introduced conflicting changes. How do you resolve this using Git?',
    )
  }
  scenarioBased.push(
    'A production bug appears only under load and is hard to reproduce locally. Explain your approach to narrowing it down.',
  )

  // Coding-based
  if (has('coreCS', 'DSA')) {
    codingBased.push(
      'Write or describe an algorithm to find the first non-repeating character in a string and analyze its complexity.',
    )
  }
  if (has('languages', 'JavaScript') || has('languages', 'Python')) {
    codingBased.push(
      'Given a list of API responses, write a function in your primary language to aggregate and sort them by timestamp.',
    )
  }

  // Behavioral (tech-stack related)
  if (has('web', 'React')) {
    behavioral.push(
      'Tell me about a time you simplified a complex React component or refactored it for clarity and maintainability.',
    )
  } else {
    behavioral.push(
      'Describe a situation where you had to make a trade-off between code quality and delivery speed. How did you decide?',
    )
  }

  const takeFrom = (source, count, target) => {
    for (const q of source) {
      if (target.length >= count) break
      if (!target.includes(q)) {
        target.push(q)
      }
    }
  }

  const selected = []
  // At least 3 technical, 2 scenario, 2 coding, 1 behavioral
  takeFrom(technicalDeep, 3, selected)
  takeFrom(scenarioBased, 5, selected) // first 2 guaranteed early
  takeFrom(codingBased, 7, selected) // first 2 guaranteed early
  takeFrom(behavioral, 8, selected) // at least 1

  // Fill remaining up to 10 from any pool
  const allPools = [
    ...technicalDeep,
    ...scenarioBased,
    ...codingBased,
    ...behavioral,
  ]
  for (const q of allPools) {
    if (selected.length >= 10) break
    if (!selected.includes(q)) {
      selected.push(q)
    }
  }

  // Still not enough? Add generic but specific-style prompts
  while (selected.length < 10) {
    selected.push(
      'Tell me about a challenging bug you fixed recently and how you approached it end-to-end.',
    )
  }

  return selected.slice(0, 10)
}

export function buildCompanyIntel({ company, extractedSkills, jdText }) {
  if (!company || !company.trim()) return null

  const name = company.trim()
  const lower = name.toLowerCase()

  const knownEnterprise = [
    'amazon',
    'google',
    'meta',
    'microsoft',
    'tcs',
    'infosys',
    'wipro',
    'hcl',
    'accenture',
    'ibm',
    'oracle',
    'cognizant',
    'capgemini',
  ]

  let sizeCategory = 'Startup'
  if (knownEnterprise.some((kw) => lower.includes(kw))) {
    sizeCategory = 'Enterprise'
  }

  let industry = 'Technology Services'
  const jdLower = (jdText || '').toLowerCase()
  if (lower.includes('bank') || jdLower.includes('fintech') || jdLower.includes('finance')) {
    industry = 'Financial Services'
  } else if (jdLower.includes('healthcare') || jdLower.includes('hospital')) {
    industry = 'Healthcare / MedTech'
  } else if (jdLower.includes('edtech') || jdLower.includes('education')) {
    industry = 'Education / EdTech'
  }

  let typicalHiringFocus =
    'Balanced focus on problem solving, fundamentals, and ability to work with the stated tech stack.'

  if (sizeCategory === 'Enterprise') {
    typicalHiringFocus =
      'Structured emphasis on DSA, core CS fundamentals, and consistency across multiple interview rounds.'
  } else if (sizeCategory === 'Startup') {
    typicalHiringFocus =
      'Practical problem solving, depth in the primary stack, and ability to ship features end-to-end.'
  }

  return {
    name,
    industry,
    sizeCategory,
    typicalHiringFocus,
    note: 'Demo Mode: Company intel generated heuristically',
  }
}

export function buildRoundMapping(extractedSkills, sizeCategory) {
  const has = (cat, skill) =>
    Array.isArray(extractedSkills?.[cat]) &&
    extractedSkills[cat].some(
      (s) => s.toLowerCase() === skill.toLowerCase(),
    )

  const rounds = []
  const size = sizeCategory || 'Startup'

  if (size === 'Enterprise') {
    const dsaHeavy = has('coreCS', 'DSA')
    rounds.push({
      id: 'r1',
      title: dsaHeavy ? 'Round 1: Online Test (DSA + Aptitude)' : 'Round 1: Online Test',
      why: dsaHeavy
        ? 'Filters for basic problem solving under time pressure and comfort with quantitative aptitude.'
        : 'Initial filter on general reasoning and basic programming awareness.',
    })
    rounds.push({
      id: 'r2',
      title: 'Round 2: Technical (DSA + Core CS)',
      why: 'Validates understanding of data structures, algorithms, and CS fundamentals expected for large-scale environments.',
    })
    rounds.push({
      id: 'r3',
      title: 'Round 3: Tech + Projects',
      why: 'Connects your theoretical knowledge to real projects, architecture choices, and trade-offs.',
    })
    rounds.push({
      id: 'r4',
      title: 'Round 4: HR / Managerial',
      why: 'Assesses communication, team fit, and alignment with long-term organizational expectations.',
    })
  } else {
    const hasReact = has('web', 'React')
    const hasNode = has('web', 'Node.js')
    const stackHeavy = hasReact || hasNode

    if (stackHeavy) {
      rounds.push({
        id: 'r1',
        title: 'Round 1: Practical Coding',
        why: 'Checks whether you can translate requirements into working code using the advertised stack.',
      })
      rounds.push({
        id: 'r2',
        title: 'Round 2: System Discussion',
        why: 'Explores how you design, structure, and reason about real features and trade-offs.',
      })
      rounds.push({
        id: 'r3',
        title: 'Round 3: Culture & Collaboration',
        why: 'Evaluates how you communicate, own work, and collaborate in a fast-moving environment.',
      })
    } else {
      rounds.push({
        id: 'r1',
        title: 'Round 1: Coding & Problem Solving',
        why: 'Ensures you can solve implementation-level problems efficiently in your primary language.',
      })
      rounds.push({
        id: 'r2',
        title: 'Round 2: Technical Deep Dive',
        why: 'Goes deeper into your project decisions, database design, and deployment practices.',
      })
      rounds.push({
        id: 'r3',
        title: 'Round 3: Founder / Manager Conversation',
        why: 'Focuses on ownership, ambiguity handling, and your fit with the company’s stage and roadmap.',
      })
    }
  }

  return rounds
}

export function analyzeJd({ company, role, jdText }) {
  const {
    extractedSkills,
    groupedSkills,
    hasAtLeastOneSkill,
    totalSkills,
  } = extractSkillsFromJd(jdText || '')

  const { score, label } = computeReadinessScore({
    extractedSkills,
    totalSkills,
    company,
    role,
    jdText: jdText || '',
  })
  const checklist = buildRoundChecklist(extractedSkills)
  const plan = buildSevenDayPlan(extractedSkills)
  const questions = buildQuestions(extractedSkills)
  const companyIntel = buildCompanyIntel({
    company,
    extractedSkills,
    jdText,
  })
  const roundMapping = buildRoundMapping(
    extractedSkills,
    companyIntel?.sizeCategory,
  )

  return {
    extractedSkills,
    groupedSkills,
    hasAtLeastOneSkill,
    readinessScore: score,
    readinessLabel: label,
    checklist,
    plan,
    questions,
    companyIntel,
    roundMapping,
  }
}

