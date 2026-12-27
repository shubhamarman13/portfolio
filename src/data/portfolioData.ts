// ===== Portfolio Data Configuration =====
// Complete LinkedIn profile data for Shubham Arman
// Last updated: December 2026

// Job lengths are worked out from the start date, so they never go stale.
// Counts both the first and the current month, the way LinkedIn does.
const since = (year: number, month: number) => {
  const now = new Date()
  const total = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month) + 1
  const y = Math.floor(total / 12)
  const m = total % 12
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ')
}

// YouTube numbers, read from the channel on 28 December 2026.
export const youtube = { subscribers: '670+', videos: '98', views: '195,000+' }

export const portfolioData = {
  // Personal Info
  name: "Shubham Arman",
  title: "Associate Software Engineer at Accenture",
  tagline: "Founder of The Upcoming Programmer | Former President – Bodh Script Coding Club (LPU) | C++ & Python Developer",
  email: "shubhamarman13@gmail.com",
  phone: "", // the old value was a sample number; the row stays hidden while this is empty
  location: "Phagwara, Punjab / Gurugram, India",
  resumeLink: import.meta.env.BASE_URL + "Shubham_Arman_Resume.docx",
  blogLink: "https://theupcomingprogrammer.com/",
  connections: "500+",

  // Social Links
  socials: {
    github: "https://github.com/shubhamarman13",
    linkedin: "https://www.linkedin.com/in/shubhamarman/",
    youtube: "https://www.youtube.com/@THEUPCOMINGPROGRAMMER",
    instagram: "https://www.instagram.com/shubhamarman13/",
  },

  // About Section
  about: {
    description: `I'm an Associate Software Engineer at Accenture, working in network security and firewalls with 
    Palo Alto and Zscaler. I also build automation tools that turn hours of manual security checks into one upload. As the 
    Founder of "The Upcoming Programmer" — a YouTube channel with ${youtube.subscribers} subscribers, ${youtube.videos} videos and ${youtube.views} 
    views — I help students transition from college to corporate careers.

    Former President of Bodh Script Coding Club at LPU, I've organized workshops, hackathons, and mentored 
    100+ students. With hands-on experience in cybersecurity, data science, DevSecOps, and full-stack 
    development, I bring a unique blend of technical depth and leadership to everything I do.`,
    highlights: [
      `${since(2025, 8)} at Accenture`,
      `${youtube.subscribers} YouTube subscribers`,
      `${youtube.videos} tutorial videos`,
      `${youtube.views} total views`,
    ],
  },

  // Skills (comprehensive from LinkedIn)
  skills: [
    { name: "Python", category: "backend" },
    { name: "C++", category: "backend" },
    { name: "Java", category: "backend" },
    { name: "C", category: "backend" },
    { name: "HTML5 & CSS3", category: "frontend" },
    { name: "React.js", category: "frontend" },
    { name: "JavaScript", category: "frontend" },
    { name: "Bootstrap", category: "frontend" },
    { name: "WordPress", category: "frontend" },
    { name: "Tkinter (GUI)", category: "frontend" },
    { name: "Java Swing", category: "frontend" },
    { name: "Palo Alto Firewalls", category: "security" },
    { name: "Zscaler", category: "security" },
    { name: "Security Automation", category: "security" },
    { name: "Cybersecurity (OWASP)", category: "security" },
    { name: "Cloud Security (AWS)", category: "security" },
    { name: "NIST Framework", category: "security" },
    { name: "SIEM & Firewalls", category: "security" },
    { name: "DevSecOps", category: "security" },
    { name: "MySQL / DB Security", category: "tools" },
    { name: "Data Science & ML", category: "tools" },
    { name: "Linux Administration", category: "tools" },
    { name: "Microsoft Power BI", category: "tools" },
    { name: "NumPy & Pandas", category: "tools" },
    { name: "Git & GitHub", category: "tools" },
    { name: "Agile & ITIL 4", category: "tools" },
    { name: "Generative AI", category: "tools" },
  ],

  // Skill Categories
  skillCategories: [
    { key: "all", label: "All" },
    { key: "frontend", label: "Frontend" },
    { key: "backend", label: "Backend" },
    { key: "security", label: "Security" },
    { key: "tools", label: "Tools & Data" },
  ],

  // Experience
  experience: [
    {
      role: "Associate Software Engineer",
      company: "Accenture",
      type: "Trainee",
      duration: `August 2025 – Present · ${since(2025, 8)}`,
      location: "Gurugram, Haryana, India · Remote",
      description: [
        "Work in network security and firewalls, day to day on Palo Alto and Zscaler",
        "Built three automation tools now in official use: IOC Analyzer, Firewall Rule Review, and Firewall Health Check & Backup",
        "Received the Best Skill Star Award in 2026",
        "Trained in OWASP Top 10, NIST Framework, SIEM, cloud security (AWS) and ITIL 4",
      ],
    },
    {
      role: "Founder & Content Creator",
      company: "The Upcoming Programmer (YouTube)",
      type: "Self-employed",
      duration: `July 2023 – Present · ${since(2023, 7)}`,
      location: "India · Remote",
      description: [
        "Founded an online learning platform helping students transition from LPU to MNC careers",
        "Create easy-to-understand tutorials on Python, C, C++, Java, HTML, CSS, Web Development with WordPress & Bootstrap",
        "Guide MCA/BCA/BTech students on coding, projects and college to corporate life transition",
        `Grew channel to ${youtube.subscribers} subscribers, ${youtube.videos} videos and ${youtube.views} total views`,
      ],
    },
    {
      role: "President",
      company: "Bodh Script Coding Club – Lovely Professional University",
      type: "Full-time",
      duration: "February 2025 – August 2025 · 7 mos",
      location: "LPU Phagwara, Punjab · On-site",
      description: [
        "Led and managed the university's coding club fostering innovation, collaboration and learning",
        "Organized coding workshops, hackathons and technical events to enhance programming skills",
        "Mentored and guided club members in various coding languages, tools and technologies",
        "Collaborated with faculty and external organizations for knowledge-sharing and industry exposure",
      ],
    },
    {
      role: "Data Science Intern",
      company: "Prodigy InfoTech",
      type: "Internship",
      duration: "June 2024 – August 2024 · 3 mos",
      location: "Remote",
      description: [
        "Analyzed large datasets to uncover actionable insights for business decisions",
        "Developed and optimized machine learning models using Python and statistical techniques",
        "Applied data visualization, data wrangling, and APIs & web scraping",
        "Collaborated with cross-functional teams on real-world data-driven projects",
      ],
    },
    {
      role: "Managed Network Expert (CS)",
      company: "Chegg India",
      type: "Freelance",
      duration: "February 2022 – June 2023 · 1 yr 5 mos",
      location: "Patna, Bihar, India",
      description: [
        "Provided expert solutions in C, C++, Python, HTML, CSS, Java and Tkinter",
        "Helped thousands of students understand complex programming concepts",
        "Maintained high quality standards and accuracy on the platform",
      ],
    },
    {
      role: "Intern",
      company: "Humana People to People India",
      type: "Internship",
      duration: "May 2018 – February 2020 · 1 yr 10 mos",
      location: "Bikram, Bihar, India",
      description: [
        "One of the best and most enriching experiences during college life",
        "Gained hands-on community development and teamwork experience",
        "Completed 2-year School Experience Program (SEP)",
      ],
    },
  ],

  // Projects
  projects: [
    {
      id: "ioc",
      title: "IOC Analyzer",
      description:
        "Built for Accenture. Upload an Excel sheet of thousands of IP addresses and it checks each one on three reputation platforms, then recommends block, allow or review.",
      tech: ["Threat intelligence", "Automation", "Excel"],
      liveLink: "#",
      githubLink: "#",
      featured: true,
    },
    {
      id: "health",
      title: "Firewall Health Check & Backup",
      description:
        "Built for Accenture and used globally. One click backs up every firewall, another checks their health and writes the report.",
      tech: ["Firewalls", "Backup", "Reporting", "Automation"],
      liveLink: "#",
      githubLink: "#",
      featured: true,
    },
    {
      id: "firewall",
      title: "Firewall Rule Review",
      description:
        "Built for Accenture. Upload a raw firewall export and it rates every rule against a baseline, with a recommendation and action. It replaces five to six hours of manual work per firewall.",
      tech: ["Firewalls", "Baseline checks", "Risk rating", "Automation"],
      liveLink: "#",
      githubLink: "#",
      featured: true,
    },
    {
      id: "atm",
      title: "ATM Machine Simulation in C++",
      description:
        "A console-based ATM system implementing common banking operations — check balance, deposit and withdraw with PIN verification for security. Clean OOP architecture with error handling.",
      tech: ["C++", "OOP", "Console App", "Security"],
      liveLink: "#",
      githubLink: "https://github.com/shubhamarman13/ATM-machine-code-in-C-plus-plus",
      featured: true,
    },
    {
      id: "ml",
      title: "Data Science & ML Projects",
      description:
        "Built machine learning models and performed large-scale data analysis during internship at Prodigy InfoTech — uncovering actionable insights using Pandas, NumPy and Scikit-learn.",
      tech: ["Python", "Pandas", "NumPy", "Scikit-learn", "Data Viz"],
      liveLink: "#",
      githubLink: "#",
      featured: false,
    },
    {
      id: "converter",
      title: "UniversalConverter — Multi-Unit Converter",
      description:
        "A Python + Tkinter GUI tool for converting multiple units — weight, distance, temperature. User-friendly design for switching between metrics like kilograms to pounds or Celsius to Kelvin.",
      tech: ["Python", "Tkinter", "GUI Development", "OOP"],
      liveLink: "#",
      githubLink: "https://github.com/shubhamarman13/UniversalConverter-A-Multi-Unit-Converter-with-Python-Tkinter",
      featured: true,
    },
    {
      id: "blog",
      title: "The Upcoming Programmer (Blog & Platform)",
      description:
        "A comprehensive website designed to provide in-depth knowledge on programming — C, C++, Python, web development and digital marketing. Features tutorials, interactive exercises, and a progressive learning path from fundamentals to advanced concepts.",
      tech: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "WordPress", "SEO"],
      liveLink: "",
      githubLink: "https://github.com/shubhamarman13",
      featured: true,
    },
    {
      id: "youtube",
      title: "YouTube Educational Channel",
      description:
        `Created ${youtube.videos} videos on programming fundamentals (Python, C++, Java, HTML/CSS) and campus-to-corporate guidance, reaching ${youtube.views} views and ${youtube.subscribers} subscribers.`,
      tech: ["Content Creation", "Python", "C++", "Java", "HTML/CSS"],
      liveLink: "https://www.youtube.com/@THEUPCOMINGPROGRAMMER",
      githubLink: "#",
      featured: false,
    },
  ],

  // Education
  education: [
    {
      degree: "Master of Computer Applications (MCA)",
      institution: "Lovely Professional University",
      duration: "September 2023 – July 2025",
      grade: "9.04 CGPA",
      description: "Specialized in Computer Applications with focus on software development, data science, and leadership as President of Bodh Script Coding Club.",
    },
    {
      degree: "Bachelor of Computer Applications (BCA)",
      institution: "Aryabhatta Knowledge University (AKU), Patna",
      duration: "October 2020 – August 2023",
      grade: "8.88 CGPA",
      description: "Built a strong foundation in computer science, programming, front-end development, and teamwork.",
    },
    {
      degree: "Diploma in Elementary Education (D.El.Ed)",
      institution: "DIET Patna Bikram",
      duration: "2018 – 2020",
      grade: "85%",
      description: "Mathematics and Science for primary level education with 2-year School Experience Program (SEP) and CTET qualified (100 marks).",
    },
    {
      degree: "Intermediate (Science)",
      institution: "College of Commerce & Science",
      duration: "2015 – 2017",
      grade: "73% (Grade A)",
      description: "Science stream with strong foundation in mathematics and analytical thinking.",
    },
    {
      degree: "Matriculation (10th)",
      institution: "Park Mount Public School, Patna",
      duration: "2008 – 2015",
      grade: "95%",
      description: "Completed matriculation with distinction.",
    },
  ],

  // Certifications
  certifications: [
    { name: "Python for Data Analysis: Pandas & NumPy", issuer: "Coursera", date: "Sep 2024" },
    { name: "Introduction to Programming Using Python", issuer: "Saylor University", date: "Sep 2024" },
    { name: "Java Swing App Development", issuer: "Lovely Professional University", date: "Jun 2024" },
    { name: "Hack Quest 24 Hours CTF Challenge", issuer: "upGrad", date: "Apr 2024" },
    { name: "Build-a-Thon Hackathon", issuer: "Board Infinity", date: "Apr 2024" },
    { name: "React Basics", issuer: "Meta", date: "Apr 2024" },
    { name: "C++ Programming", issuer: "Saylor University", date: "Feb 2024" },
    { name: "Software Engineering", issuer: "Saylor University", date: "Dec 2023" },
    { name: "HTML and CSS Programming", issuer: "DevTown", date: "Oct 2022" },
    { name: "Python Logic Building", issuer: "Tech-Build", date: "Feb 2022" },
  ],

  // Recommendations
  recommendations: [
    {
      name: "Girish Kumar",
      title: "Associate Professor, LPU",
      text: "He is a highly knowledgeable professional with deep expertise in his field. We have collaborated on several patents, during which we had the opportunity to address and overcome challenges faced by humanity. Overall, he is extremely dedicated and hardworking.",
    },
    {
      name: "Sanjeev Yadav",
      title: "Software Engineer @Capgemini",
      text: "His dedication, consistency, and ability to learn quickly stood out. His hard work and sharp communication skills helped him secure offers from three reputed MNCs – LTI Mindtree, Capgemini, and Accenture.",
    },
    {
      name: "Adarsh Singh",
      title: "Data Engineering & AI @ Capgemini",
      text: "Shubham possesses a strong foundation in programming languages, particularly C++, and demonstrates exceptional analytical skills. His ability to tackle complex problems with innovative solutions is truly impressive.",
    },
    {
      name: "Neeru Kumari Jha",
      title: "Life Skills & Soft Skills Trainer",
      text: "Dedicated, Quick Learner and Believes in Exploring things by accepting challenges. Keep doing good. Wish you great luck.",
    },
  ],

  // Honors & Awards
  honors: [
    "Best Skill Star Award — Accenture, 2026",
    "Python Logic Building — 1st Position in Quiz (Tech-Build, 2022)",
    "CTET Qualified — Central Teacher Eligibility Test (Score: 100, Jan 2020)",
    "STET Qualified — State Teacher Eligibility Test (Bihar Government)",
    "3 MNC Offers — LTI Mindtree, Capgemini & Accenture",
  ],
};
