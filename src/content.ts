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

/** Collected as coins on the road, in this order. */
export const coins = ['React', 'TypeScript', 'Next.js', 'ASP.NET Core', 'C#', 'SQL Server', 'Tailwind CSS', 'Python']

export const skills = [
  ['Frontend', ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS', 'PrimeReact', 'Responsive Web Design', 'Vite']],
  ['Backend', ['C#', '.NET', 'ASP.NET Core Web API', 'RESTful APIs', 'Microsoft SQL Server', 'SQL', 'Node.js', 'Express.js']],
  ['AI and data', ['Python', 'Machine Learning', 'scikit-learn', 'OpenCV', 'Computer Vision', 'YOLOv3', 'Flask', 'Pandas', 'NumPy']],
  ['Tools and process', ['Git', 'GitHub', 'Azure DevOps', 'Agile', 'Code Review', 'Figma']],
  ['Domain', ['Electronic Health Records (EHR)', 'Healthcare IT']],
  ['Soft skills', ['Mentoring', 'Knowledge transfer', 'Technical interviewing', 'Event organising']],
] as [string, string[]][]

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

export const posts = [
  '12 Months at Meridian Technology Solutions: one year from intern to full-stack contributor',
  'Month 13: being on the other side of the interview table',
  'AI vs fundamentals: what kind of developer stays valuable',
  'Starting my M.Tech alongside a full-time job',
  'SmartVision and Health Care Center project write-ups',
]

export const contactLine = "Have a project, role or idea in mind? I'd love to hear about it."
