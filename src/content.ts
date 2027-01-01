/** Every word on the site lives here. Edit this file to update the portfolio. */

export const person = {
  name: 'Habeeb Mustafa Alkaf',
  email: 'habeebmustafa27@gmail.com',
  linkedin: 'https://linkedin.com/in/mustafa-alkaf',
  github: 'https://github.com/mustafa-alkaf',
}

export const hero = {
  headline: "Hi, I'm Mustafa.",
  sub: "I build products from the UI to the API, and I'm heading into AI.",
  support: 'Software Developer at Meridian Technology Solutions, Hyderabad',
}

export const about = {
  paragraphs: [
    'I build web applications from the interface to the API. At Meridian Technology Solutions I work across the stack on an Electronic Health Records (EHR) platform, with React, Next.js and TypeScript on the frontend and C#, ASP.NET Core Web API and SQL Server on the backend.',
    "I joined Meridian as a Software Developer Intern in November 2025 and was converted to full-time six months later. Along the way I've built three production websites single-handedly, shipped the complete frontend of a public health database application, and developed core modules of an EHR system. Beyond my own code, I review pull requests, keep our UI consistent and help new developers get up to speed.",
    "Alongside work, I'm pursuing an M.Tech in Computer Science at Deccan College of Engineering and Technology. AI is where I'm heading next: I've built a real-time object detection system and an ML-based disease prediction app, and I'm deepening my machine learning foundations through my coursework.",
  ],
  facts: [
    ['1+ year', 'professional experience, intern to full-time'],
    ['100+', 'responsive pages and reusable components delivered'],
    ['5', 'company and client applications worked on'],
    ['3', 'production websites built single-handedly'],
    ['8.34', 'B.E. CGPA, Computer Science'],
  ],
}

export const jobs = [
  {
    id: 'job-fulltime',
    role: 'Software Developer',
    type: 'Full-time',
    org: 'Meridian Technology Solutions Inc.',
    when: 'May 2026 – Present',
    points: [
      'Developed the Allergy & Immunology modules of Health Vision EHR, an Electronic Health Records platform: patient registration, patient chart, scheduling, intake & consult, biologics and settings, built in React and TypeScript with their API integrations.',
      'Build backend features and enhancements in C# and ASP.NET Core Web API on SQL Server, taking features from database to UI.',
      'Worked on frontend and integrations for additional specialty modules and on a module migration covering layouts, admin pages, reports and settings.',
      'Made existing functionality configurable while keeping behaviour consistent across the application.',
      'Designed and developed 2 client websites single-handedly: Kaizen Health and the Health Vision product website (Next.js, TypeScript, Tailwind CSS).',
      'Review pull requests for UI consistency and maintain shared frontend standards with PrimeReact, Lucide React and Tailwind CSS.',
      'Run knowledge-transfer sessions, onboard frontend interns and guide testers.',
      'Selected for the campus interview panel at MJCET (November 2026) based on frontend expertise.',
      'Recognized by the Managing Director for solo website delivery and EHR feature work.',
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'C#', 'ASP.NET Core', 'SQL Server', 'PrimeReact', 'Tailwind CSS', 'Azure DevOps'],
  },
  {
    id: 'job-intern',
    role: 'Software Developer Intern',
    type: 'Internship, 6 months',
    org: 'Meridian Technology Solutions Inc.',
    when: 'Nov 2025 – Apr 2026',
    points: [
      'Designed the Meridian Technology Solutions company website in Figma and built it single-handedly with React, Next.js, TypeScript and Tailwind CSS, then rebuilt it to a new design during a redesign.',
      'Built the complete frontend of EPHD (Electronic Public Health Database), a full-stack web application, including backend API integration.',
      'Fixed frontend issues in HRMS (HR Management System) and began frontend development on Health Vision EHR.',
      'Worked in an agile workflow with Git, GitHub and Azure DevOps (work items, pull requests, code reviews).',
      'Converted to a full-time Software Developer role after 6 months.',
    ],
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Figma', 'Git', 'Azure DevOps'],
  },
]

export const timeline = [
  ['Nov 2026', 'Selected for the MJCET campus interview panel'],
  ['Oct 2026', 'Started M.Tech, Computer Science, Deccan College of Engineering and Technology'],
  ['Sep 2026', 'Wrote first backend APIs in C# / ASP.NET Core; began shipping backend features'],
  ['May 2026', 'Converted to full-time Software Developer at Meridian'],
  ['Nov 2025', 'Joined Meridian Technology Solutions as Software Developer Intern'],
  ['Jun 2025', 'Completed B.E., Computer Science (CGPA 8.34)'],
]

export interface Project {
  id: string
  title: string
  /** Short name painted on the roadside billboard. */
  board: string
  kind: string
  what: string
  points: string[]
  stack: string[]
  link?: { label: string; href: string }
}

export const projects: Project[] = [
  {
    id: 'ehr',
    title: 'Health Vision EHR',
    board: 'Health Vision EHR',
    kind: 'Professional, Meridian',
    what: 'An Electronic Health Records platform.',
    points: ['Built the Allergy & Immunology modules end to end.', 'Ship backend features in C# and ASP.NET Core on SQL Server.'],
    stack: ['React', 'TypeScript', 'C#', 'ASP.NET Core', 'SQL Server'],
  },
  {
    id: 'ephd',
    title: 'EPHD',
    board: 'EPHD',
    kind: 'Professional, Meridian',
    what: 'Electronic Public Health Database, a full-stack web app.',
    points: ['Built the complete frontend and its API integration.'],
    stack: ['React', 'Next.js', 'TypeScript'],
  },
  {
    id: 'meridian',
    title: 'Meridian company website',
    board: 'Meridian website',
    kind: 'Professional, solo build',
    what: 'The corporate website of Meridian Technology Solutions.',
    points: ['Designed in Figma and built solo.', 'Rebuilt to a new design during a redesign.'],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'kaizen',
    title: 'Kaizen Health website',
    board: 'Kaizen Health',
    kind: 'Client work, solo build',
    what: 'A website for a healthcare client.',
    points: ['Designed and built solo.'],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'hvsite',
    title: 'Health Vision product website',
    board: 'Health Vision',
    kind: 'Client work, solo build',
    what: 'The marketing website for the Health Vision product.',
    points: ['Designed and built solo.'],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: 'hrms',
    title: 'HRMS',
    board: 'HRMS',
    kind: 'Professional, Meridian',
    what: 'An HR Management System.',
    points: ['Fixed frontend bugs across the application.'],
    stack: ['React', 'TypeScript'],
  },
  {
    id: 'smartvision',
    title: 'SmartVision: Real-Time Object Detection',
    board: 'SmartVision',
    kind: 'B.E. major project, led development in a team of 3',
    what: 'A computer vision system that detects and classifies objects in images, videos and live camera feeds.',
    points: [
      'Built the detection pipeline with Python, OpenCV and the YOLOv3 deep learning model.',
      'Tuned detection parameters to keep results accurate in real time.',
      'Gained hands-on experience in model training, optimisation and performance tuning.',
    ],
    stack: ['Python', 'OpenCV', 'YOLOv3', 'Deep Learning', 'Computer Vision'],
  },
  {
    id: 'healthcare',
    title: 'Health Care Center: AI Disease Prediction',
    board: 'Health Care Center',
    kind: 'B.E. minor project, led development in a team of 3',
    what: 'A Flask web app that predicts likely diseases from symptoms, typed or spoken.',
    points: [
      'Trained on 132 symptoms across 41 diseases using Random Forest and Decision Tree classifiers.',
      'Added voice input with a speech-to-text module for accessibility.',
      'Shows a description, precautions, diet suggestions and recommended physical activity for each prediction.',
    ],
    stack: ['Python', 'Flask', 'scikit-learn', 'Pandas', 'NumPy'],
    link: { label: 'View code on GitHub', href: 'https://github.com/mustafa-alkaf/health_care' },
  },
  {
    id: 'caresentinel',
    title: 'CareSentinel: Clinic Platform with AI Triage',
    board: 'CareSentinel',
    kind: 'M.Tech project, solo build, in progress',
    what: 'A clinic platform with AI-assisted triage, where safety rules run before the model.',
    points: [
      'Put 47 red-flag rules in front of a retrained symptom model. On 41 test cases written for the project, the model alone missed 9 of 15 emergencies; with the rules, all 15 were caught.',
      'Built the clinic side: patients, scheduling, a live queue, visits, prescribing checks and laboratory results, with role-based access and an audit trail.',
      'Showed why the symptom dataset usually gets reported at 100% accuracy: the test data repeats the training data.',
    ],
    stack: ['Python', 'FastAPI', 'scikit-learn', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
    link: { label: 'View code on GitHub', href: 'https://github.com/mustafa-alkaf/CareSentinel' },
  },
  {
    id: 'portfolio',
    title: 'This portfolio',
    board: 'This portfolio',
    kind: 'Personal project',
    what: 'The drive you are on: a miniature Hyderabad that runs in the browser.',
    points: [
      'Every building, vehicle and tree is generated in code with Three.js; there are no downloaded 3D models.',
      'Scrolling drives the auto and the camera; light and dark themes are day and night in the same world.',
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Vite'],
  },
]

export interface Study {
  /** What the product or project is for. */
  need: string
  /** What Mustafa did. */
  built: string[]
  /** What was hard about it, or what it taught. */
  hard?: string
  /** What came of it. Only add what can be backed up. */
  result?: string
  /** How it fits together, in order. `mine` marks the parts Mustafa worked on. */
  flow: { label: string; mine?: boolean }[]
  /** Headline figures, such as ['41', 'diseases covered']. */
  numbers?: [string, string][]
  /**
   * Screenshots or short muted clips, placed in public/projects/.
   * Client work stays out unless the client has agreed to it.
   */
  media?: { type: 'image' | 'video'; src: string; alt: string }[]
  /** Shown when code and screens can't be. */
  note?: string
}

const PRIVATE = 'Client code and screens are private, so this shows the shape of the work, not the product.'

/** Close-ups, opened from a project's billboard. Every project id needs one. */
export const studies: Record<string, Study> = {
  ehr: {
    need: 'Clinics run on connected workflows: registering a patient, keeping the chart, scheduling, consulting. An EHR platform holds all of that in one place.',
    built: [
      'The Allergy & Immunology modules: patient registration, patient chart, scheduling, intake and consult, biologics, and settings.',
      'Backend features and enhancements in C# and ASP.NET Core Web API on SQL Server.',
      'Configurable options for existing features, with behaviour kept consistent across the application.',
    ],
    hard: 'Healthcare workflows are interconnected, so a change has to respect the routing, state and behaviour already around it. Understanding the system comes before changing it.',
    result: 'Recognized by the Managing Director for EHR feature work.',
    flow: [{ label: 'React and TypeScript screens', mine: true }, { label: 'ASP.NET Core Web API', mine: true }, { label: 'SQL Server', mine: true }],
    note: PRIVATE,
  },
  ephd: {
    need: 'A public health database is only useful if people can work with it easily. EPHD puts it behind a modern web app.',
    built: ['The complete frontend.', 'Its integration with the backend API.'],
    hard: 'The new frontend had to work with existing healthcare workflows and an established backend.',
    flow: [{ label: 'React and Next.js frontend', mine: true }, { label: 'API integration', mine: true }, { label: 'Backend and database' }],
    note: PRIVATE,
  },
  meridian: {
    need: 'Meridian needed a company website, and later a new design for it.',
    built: ['The design, in Figma.', 'The whole site, single-handedly.', 'A rebuild to the new design during the redesign.'],
    hard: 'Turning a design into code is about spacing, responsiveness and restrained motion as much as layout.',
    result: 'Recognized by the Managing Director for solo website delivery.',
    flow: [{ label: 'Figma design', mine: true }, { label: 'Next.js and Tailwind CSS build', mine: true }, { label: 'Company website', mine: true }],
  },
  kaizen: {
    need: 'A healthcare client needed a website.',
    built: ['The design and the build, single-handedly.'],
    result: 'One of three production websites built solo.',
    flow: [{ label: 'Design', mine: true }, { label: 'Next.js and Tailwind CSS build', mine: true }, { label: 'Client website', mine: true }],
  },
  hvsite: {
    need: 'The Health Vision product needed a website of its own to present it.',
    built: ['The design and the build, single-handedly.'],
    result: 'One of three production websites built solo.',
    flow: [{ label: 'Design', mine: true }, { label: 'Next.js and Tailwind CSS build', mine: true }, { label: 'Product website', mine: true }],
  },
  hrms: {
    need: 'An internal platform for employee and administrative workflows.',
    built: ['Fixes for frontend bugs across the application.'],
    hard: 'Internal systems need clear states and careful coordination with how the backend behaves.',
    flow: [{ label: 'Bug in a work item' }, { label: 'React and TypeScript fix', mine: true }, { label: 'Pull request and review', mine: true }],
    note: PRIVATE,
  },
  smartvision: {
    need: 'Recognise what is in front of a camera, as it happens: in images, recorded video or a live feed.',
    built: ['The detection pipeline, with Python, OpenCV and the YOLOv3 deep learning model.', 'Tuned detection parameters to keep results accurate in real time.', 'Led development in a team of 3.'],
    hard: 'Motion blur, changing light and moving video. A vision system has to cope with the conditions it will really run in.',
    result: 'Hands-on experience in model training, optimisation and performance tuning.',
    flow: [{ label: 'Image, video or live camera' }, { label: 'OpenCV reads the frames', mine: true }, { label: 'YOLOv3 detects objects', mine: true }, { label: 'Boxes and labels', mine: true }],
  },
  healthcare: {
    need: 'Symptoms are easier to describe than to look up. This app takes them typed or spoken and suggests likely conditions.',
    built: ['Random Forest and Decision Tree classifiers, trained on symptom data.', 'Voice input through a speech-to-text module, for accessibility.', 'Result pages with a description, precautions, diet suggestions and recommended activity.', 'Led development in a team of 3.'],
    hard: 'Software that touches health decisions has to be clear about its limits. This is an academic project, not medical advice.',
    flow: [{ label: 'Typed or spoken symptoms' }, { label: 'Speech to text', mine: true }, { label: 'Random Forest and Decision Tree', mine: true }, { label: 'Likely disease and guidance', mine: true }],
    numbers: [['132', 'symptoms'], ['41', 'diseases'], ['2', 'classifiers']],
  },
  caresentinel: {
    need: "Clinics have to spot the patient who can't wait. CareSentinel brings patient records, the waiting-room queue and triage into one system, and a clinician makes the final call.",
    built: [
      'Red-flag safety rules that run before any model and can only raise the urgency, never lower it.',
      'A retrained symptom model, compared with four others on incomplete and noisy symptoms.',
      'The clinic platform: patients, scheduling, a live queue, visits, prescribing checks and laboratory results.',
      'Role-based access and an audit trail of who opened which record.',
    ],
    hard: 'Knowing what to trust. The symptom dataset usually gets reported at 100% accuracy, but only because its test data repeats its training data. And the better model at naming a disease turned out to be worse at spotting an emergency.',
    result: 'On 41 test cases, the model alone missed 9 of the 15 emergencies. With the rules in front, all 15 were caught. Those cases were written for this project, so an independent set is the next real test.',
    flow: [{ label: 'Symptoms and vital signs', mine: true }, { label: 'Red-flag safety rules', mine: true }, { label: 'Symptom model', mine: true }, { label: 'Suggested urgency', mine: true }, { label: 'Clinician decides' }],
    numbers: [['47', 'safety rules'], ['41', 'test cases'], ['15/15', 'emergencies caught']],
    note: 'A research project, not a medical device. All of its patient data is synthetic.',
  },
  portfolio: {
    need: 'Most portfolios are read. This one is meant to be driven, and still be a complete, readable page.',
    built: ['One road curve that ties every section of the page to a place in the city.', 'Buildings, vehicles, people, weather and sound effects, all generated in code.', 'Day and night as the light and dark themes, plus rain, free drive and a driver who answers questions.'],
    hard: 'Keeping it smooth: each landmark is merged into a few meshes, and resolution drops automatically on slower machines.',
    flow: [{ label: 'Scroll or drive', mine: true }, { label: 'Point on the road', mine: true }, { label: 'Auto and camera', mine: true }, { label: 'Three.js scene', mine: true }],
    numbers: [['0', '3D models downloaded'], [String(projects.length), 'billboards'], ['1', 'neural network, learning live']],
  },
}

/**
 * The narration: one short line for each stop on the road, shown as a caption and read aloud
 * when "Narrate" is on. Keep each to a single breath, and run `npm run narrate` after a change.
 */
export const say: Record<string, string> = {
  home: "Salaam, I'm Mustafa. Hop in, and I'll show you what I build.",
  about: "I'm a full-stack developer at Meridian, building healthcare software from the UI to the API.",
  facts: 'A little over a year in: more than a hundred pages and components, and three production sites built solo.',
  bridge: 'Over the bridge to HITEC City, where I joined Meridian as an intern in November 2025.',
  'job-fulltime': 'Six months later I went full-time. Now I ship health record features from database to UI.',
  'job-intern': 'As an intern I designed and built the company website, and the whole EPHD frontend.',
  timeline: 'From intern to the interview panel, in twelve months.',
  'projects-title': "Ten projects ahead. Here's each one in a line.",
  ehr: 'Health Vision EHR: I built its Allergy and Immunology modules, from database to screen.',
  ephd: 'EPHD, a public health database: I built the entire frontend and connected its API.',
  meridian: "Meridian's own website: I designed it in Figma and built it single-handedly.",
  kaizen: "Kaizen Health: a healthcare client's website, designed and built solo.",
  hvsite: 'The Health Vision product website: another solo design and build.',
  hrms: 'HRMS, an HR system: I fixed bugs right across its frontend.',
  smartvision: 'SmartVision spots and names objects in live video, using Python and YOLOv3.',
  healthcare: 'Health Care Center: tell it your symptoms, typed or spoken, and it suggests likely diseases.',
  caresentinel: "CareSentinel, my master's project: clinic software where safety rules step in before the AI does.",
  portfolio: "And the one you're riding through: a whole city, generated in code.",
  'skills-title': 'Now, the skills behind all that work.',
  'skills-frontend': 'On the screen side: React, Next.js and TypeScript.',
  'skills-backend': 'Behind the screen: C# and ASP.NET Core, on SQL Server.',
  'skills-ai': "And where I'm heading: Python, computer vision and machine learning.",
  'skills-tools': 'Around the code: Git, Azure DevOps, Figma, code reviews and mentoring.',
  education: "I'm back at college for an M.Tech in Computer Science, alongside the job.",
  certifications: 'Most of my extra training points one way: Python and machine learning.',
  activities: 'I also mentor, review code, and interviewed frontend candidates on campus.',
  now: "Right now I'm shipping health record features and studying machine learning.",
  ai: "And this is where the road leads. I'm learning AI, and here's how far I've come.",
  'ai-net': 'This one is real: a tiny neural network, learning in your browser as you watch.',
  contact: "That's my road so far. If you're going my way, get in touch.",
}

/** Collected as coins on the road, in this order. */
export const coins = ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'C#', 'ASP.NET Core', 'SQL Server', 'Python']

export const skills = [
  ['Frontend', ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'PrimeReact', 'Responsive Web Design', 'Vite']],
  ['Backend', ['C#', '.NET', 'ASP.NET Core Web API', 'RESTful APIs', 'Microsoft SQL Server', 'SQL', 'FastAPI', 'PostgreSQL', 'Node.js', 'Express.js']],
  ['AI and data', ['Python', 'Machine Learning', 'scikit-learn', 'OpenCV', 'Computer Vision', 'YOLOv3', 'Flask', 'Pandas', 'NumPy']],
  ['Tools and process', ['Git', 'GitHub', 'Azure DevOps', 'Docker', 'Agile', 'Code Review', 'Figma']],
  ['Domain', ['Electronic Health Records (EHR)', 'Healthcare IT']],
  ['Soft skills', ['Mentoring', 'Knowledge transfer', 'Technical interviewing', 'Event organising']],
] as [string, string[]][]

/** The skills worth stopping for. `core` names come from the list above; `sign` is painted over the road. */
export const skillStops = [
  { id: 'skills-frontend', group: 'Frontend', core: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS'], sign: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'JavaScript', 'PrimeReact'] },
  { id: 'skills-backend', group: 'Backend', core: ['C#', 'ASP.NET Core Web API', 'Microsoft SQL Server', 'FastAPI', 'PostgreSQL'], sign: ['C#', 'ASP.NET Core', 'SQL Server', 'REST APIs', 'Node.js', 'Express.js'] },
  { id: 'skills-ai', group: 'AI and data', core: ['Python', 'OpenCV', 'YOLOv3', 'scikit-learn', 'Flask'], sign: ['Python', 'OpenCV', 'YOLOv3', 'scikit-learn', 'Pandas', 'NumPy'] },
]

export const shortSkill = (s: string) => ({ 'React.js': 'React', 'ASP.NET Core Web API': 'ASP.NET Core', 'Microsoft SQL Server': 'SQL Server' })[s] ?? s
/** Projects that list a skill in their stack, so every claim has something to show for it. */
export const usedIn = (skill: string) => projects.filter((p) => p.stack.includes(shortSkill(skill)))

export const education = [
  {
    title: 'M.Tech, Computer Science',
    org: 'Deccan College of Engineering and Technology (Osmania University)',
    when: 'Oct 2026 – Jun 2028',
    detail: 'Coursework: Machine Learning & Techniques, Advanced Data Structures, Mathematics for Computing, Software Project Management, Research Methodology & IPR.',
  },
  {
    title: 'B.E., Computer Science',
    org: 'Nawab Shah Alam Khan College of Engineering and Technology (NSAKCET), Osmania University',
    when: 'Nov 2021 – Jun 2025',
    detail: 'CGPA 8.34 (78.26%). Major project: SmartVision. Minor project: Health Care Center.',
  },
  {
    title: 'Intermediate (MPC)',
    org: 'Sri Chaitanya College',
    when: 'Jun 2019 – Sep 2021',
    detail: 'Mathematics, Physics, Chemistry.',
  },
]

export const certifications = [
  ['AI, Machine Learning & SAP Technologies (training program)', 'Edunet Foundation, 2025'],
  ['Python, Data Analysis & Machine Learning (training program)', 'Code For India Foundation, 2024'],
  ['Machine Learning A-Z: AI, Python & R + ChatGPT Prize [2025]', 'Udemy'],
  ['The Complete Python Developer', 'Udemy'],
  ['Programming for Everybody (Getting Started with Python)', 'Coursera, University of Michigan'],
  ['Python Certification', 'GeeksforGeeks'],
]

export const activities = [
  ['Campus interview panelist', 'Meridian Technology Solutions at MJCET, 2026', 'Evaluated frontend candidates; prepared scenario-based questions on problem-solving and communication.'],
  ['Mentor and reviewer', 'Meridian Technology Solutions, 2026 – Present', 'PR reviews for UI consistency, KT sessions, onboarding frontend interns, guiding testers.'],
  ['Secretary', 'Tech Wizards, NSAKCET technical club, Jan – Jun 2025', 'Organised 3 technical events for the CSE department, drawing 80–100 students; coordinated the team and faculty.'],
  ['Member', 'Cyber Elites Club, NSAKCET', 'Cybersecurity club activities.'],
  ['Writer', 'LinkedIn, 2025 – Present', 'Monthly series documenting my growth at Meridian, plus posts on AI, fundamentals and my M.Tech.'],
]

export const now = [
  'Shipping frontend and backend features on a production EHR platform',
  'Studying machine learning in depth through my M.Tech',
  'Building a public full-stack project with React and ASP.NET Core',
  'Moving towards AI engineering',
]

/** The last chapter. CareSentinel's figures are from docs/e1-triage.md and docs/symptom-model.md in its repository. */
export const aiStory = {
  title: 'The road to AI',
  paragraphs: [
    'It started with two college projects. SmartVision finds objects in live video, and Health Care Center suggests a likely disease from a list of symptoms. They showed me what machine learning can do. Now I want to know why it works.',
    "So I'm back at college. My M.Tech covers machine learning and the mathematics behind it, and I study it alongside a full-time job building healthcare software.",
    "My master's project, CareSentinel, brings the two together: a clinic platform with AI-assisted triage. It has already taught me to distrust a perfect score. The symptom dataset I began with usually gets reported at 100% accuracy, and I found out why: the test data repeats the training data.",
    "So I rebuilt the model and put safety rules in front of it. On 41 test cases, the model alone missed 9 of the 15 emergencies. With the rules, it caught all 15. That's the AI I want to build: useful, open about its limits, and with a person making the final call.",
  ],
  link: { label: 'See CareSentinel on GitHub', href: 'https://github.com/mustafa-alkaf/CareSentinel' },
  note: 'CareSentinel is a research project, not a medical device. All of its patient data is synthetic.',
  net: {
    title: 'Watch one learn',
    text: "This small neural network is training in your browser right now, working out where the yellow dots live. Tap the picture to add dots it doesn't expect, and watch it change its mind.",
  },
}

export const posts = [
  '12 Months at Meridian Technology Solutions: one year from intern to full-stack contributor',
  'Month 13: being on the other side of the interview table',
  'AI vs fundamentals: what kind of developer stays valuable',
  'Starting my M.Tech alongside a full-time job',
  'SmartVision and Health Care Center project write-ups',
]

export const contactLine = "Have a project, role or idea in mind? I'd love to hear about it."
