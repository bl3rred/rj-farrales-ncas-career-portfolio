/**
 * Resume content, transcribed from the supplied resume PDF. This is the canonical
 * source: the terminal's resume view, the standalone page and the portfolio PDF all
 * render from these objects.
 */

export interface ResumeRole {
  org: string;
  role: string;
  dates: string;
  bullets: string[];
}

export interface ResumeProject {
  name: string;
  stack: string;
  dates?: string;
  bullets: string[];
}

export const resumeHeader = {
  name: "Roland (RJ) Farrales",
  location: "Temecula, California",
  email: "rfarrales25@gmail.com",
  phone: "619-606-7321",
  links: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/roland-farrales-0aa69a376",
    },
    { label: "GitHub", href: "https://github.com/bl3rred" },
  ],
  status: "U.S. Citizen | Clearance Eligible",
};

export const education = [
  {
    school: "Mt. San Jacinto College",
    detail: "Aerospace Engineering Transfer, A.S. Mathematics",
    dates: "Jun 2025 – May 2027",
    note: "Relevant coursework: Linear Algebra, Physics: Mechanics and Waves, C++ Programming, AutoCAD.",
  },
];

export const educationGoal = "Expected B.S. in Aerospace Engineering: May 2029";

export const roles: ResumeRole[] = [
  {
    org: "Aerotype Developmental Systems",
    role: "Co-Founder / Lead Engineer",
    dates: "Jun 2025 – Present",
    bullets: [
      "Co-founded Aerotype to develop autonomous UAS prototypes for GPS-denied search-and-rescue.",
      "Integrated Cube Orange Plus, Raspberry Pi 5, cameras, and dual 77 GHz radar into a UAS stack.",
      "Secured $2,000+ in hardware and technical support through ArduPilot and Hexsoon partnerships.",
    ],
  },
  {
    org: "EagleBuilds, Mt. San Jacinto College",
    role: "Founder / President",
    dates: "Aug 2026 – Present",
    bullets: [
      "Founded MSJC's engineering builder community for hands-on student projects.",
      "Led the inaugural MLH Hacktoberfest Hack Day on agentic coding with Codex and Antigravity.",
      "Provided Arduino kits and guided students through building, deploying, and presenting projects.",
    ],
  },
  {
    org: "AWS Student Builder Group, Mt. San Jacinto College",
    role: "Group Leader",
    dates: "Nov 2026 – Present",
    bullets: [
      "Selected as an AWS Student Builder Group Leader to establish MSJC's campus builder community.",
      "Develop an initial plan for hands-on cloud and software programming with peer learning.",
      "Explore AWS Builder Center and Skill Builder resources to inform community programming.",
    ],
  },
  {
    org: "NASA L'SPACE NPWEE, FROST Team",
    role: "Project Manager",
    dates: "Sept 2026 – Present",
    bullets: [
      "Manage FROST, an interdisciplinary research effort modeling propulsor icing and ice shedding.",
      "Coordinate literature, simulation, software, and validation work across project subteams.",
      "Integrate technical research and subteam deliverables into a NASA-style aerospace proposal.",
    ],
  },
];

export const additionalRoles: ResumeRole[] = [];

export const projects: ResumeProject[] = [
  {
    name: "Onboard UAS Object-Detection Pipeline",
    stack: "Computer Vision / Embedded Systems",
    bullets: [
      "Developed a Raspberry Pi YOLO pipeline for onboard UAS object-detection experiments.",
      "Connected image capture, inference, and telemetry workflows for aerial target mapping.",
      "Adapted lightweight vision models for edge deployment in off-grid environments.",
    ],
  },
  {
    name: "DocuSpace, Orbital Mechanics Simulation Platform",
    stack: "Orbital Mechanics / Numerical Methods",
    bullets: [
      "Built a TypeScript N-body simulator with Leapfrog, RK4, and Wisdom-Holman integrators.",
      "Reached 88.7% aggregate position and velocity agreement against JPL Horizons one-year benchmarks.",
      "Built an interactive browser sandbox for Solar System configuration and visualization.",
    ],
  },
];

export const skillGroups = [
  { label: "Programming Languages", items: "C++, Python, TypeScript, Java, MATLAB" },
  {
    label: "Technical Skills",
    items: "Autonomous UAS, embedded systems, computer vision, orbital mechanics, numerical methods",
  },
  {
    label: "Tools / Frameworks",
    items: "Raspberry Pi, ArduPilot, MAVLink/MAVSDK, YOLO, Linux, Git, MongoDB, CAD",
  },
];

export const honors = [
  "NASA Space Apps Temecula Local Lead; 200+ combined registrants; coordinated six local award categories.",
  "Y Combinator Full Stack Hackathon: Top 250; QWER Hacks @ UCLA: Best Idea and Best Use of MongoDB.",
  "MLH Hackcon Scholarship; MLH DevRelCon Scholar; Science Olympiad: 2nd Air Trajectory, 7th Wind Power; AP Capstone Diploma; Phi Theta Kappa.",
];
