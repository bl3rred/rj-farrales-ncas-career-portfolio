/**
 * Resume content. Facts are taken from the supplied resume knowledge base in the
 * build brief. Where a date or figure was not supplied it is omitted rather than
 * guessed. The one-page PDF uses `roles` and `projects` exactly as they appear
 * here; the terminal's experience view also lists `additionalRoles`.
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
  links: [
    {
      label: "linkedin.com/in/roland-farrales-0aa69a376",
      href: "https://www.linkedin.com/in/roland-farrales-0aa69a376",
    },
    { label: "github.com/bl3rred", href: "https://github.com/bl3rred" },
  ],
  status: "U.S. Citizen · Clearance Eligible",
};

export const education = [
  {
    school: "Mt. San Jacinto College",
    detail: "A.S. Mathematics, Mt. San Jacinto College",
    dates: "May 2027",
  },
  {
    school: "B.S. Aerospace Engineering",
    detail: "Expected B.S. in Aerospace Engineering: May 2029",
    dates: "May 2029",
  },
];

export const roles: ResumeRole[] = [
  {
    org: "Aerotype Developmental Systems",
    role: "Co-Founder / Lead Engineer",
    dates: "Jun 2025 – Present",
    bullets: [
      "Lead design and integration for an autonomous UAS for GPS-denied search and rescue.",
      "Integrate Cube Orange Plus, Raspberry Pi 5, cameras and dual 77 GHz radar.",
      "Secured $2,000+ in funding and hardware support from ArduPilot and Hexsoon.",
    ],
  },
  {
    org: "NASA International Space Apps Challenge, Temecula",
    role: "Local Lead",
    dates: "Jul 2026 – Present",
    bullets: [
      "Lead the local NASA hackathon edition; 200+ combined registrant estimate.",
      "Built sponsorships with Adobe, Mouser Electronics and Pico Technology.",
      "Pivoted to virtual delivery after a venue disruption, keeping the schedule.",
    ],
  },
  {
    org: "EagleBuilds, Mt. San Jacinto College",
    role: "Founder / President",
    dates: "2026 – Present",
    bullets: [
      "Founded the campus technical builder community for hardware and software.",
      "Organized the inaugural MLH Hacktoberfest Hack Day with Arduino kits.",
      "Introduced students to agentic coding with OpenAI Codex and Antigravity.",
    ],
  },
  {
    org: "NASA L'SPACE NPWEE — FROST",
    role: "Project Manager",
    dates: "Sep 2026 – Present",
    bullets: [
      "Manage a team researching propulsor icing prediction and ice shedding.",
      "Coordinate literature, simulation, software and validation workstreams.",
    ],
  },
  {
    org: "Stanford Science Small Groups",
    role: "Research Participant",
    dates: "2026",
    bullets: [
      "Selected for a 10-week mentored program in RF remote sensing for search and rescue.",
    ],
  },
];

export const additionalRoles: ResumeRole[] = [
  {
    org: "Amazon Web Services (AWS)",
    role: "Student Builder Group Leader",
    dates: "2026 – Present",
    bullets: [
      "Developing a campus builder community through workshops and projects.",
    ],
  },
];

export const projects: ResumeProject[] = [
  {
    name: "DocuSpace — N-body orbital mechanics simulator",
    stack: "TypeScript",
    bullets: [
      "Built a browser N-body simulator with Leapfrog, RK4 and Wisdom-Holman.",
      "Validated Mercury through Neptune against JPL Horizons over one year.",
      "Reached 88.7% aggregate position and velocity agreement on benchmarks.",
    ],
  },
  {
    name: "Onboard UAS Object Detection Pipeline",
    stack: "Python · Raspberry Pi 5",
    dates: "Aug 2025",
    bullets: [
      "Built a Raspberry Pi 5 module for real-time capture and inference on drone imagery.",
      "Fed detections into telemetry and mapped frames via photogrammetry.",
    ],
  },
  {
    name: "Inkscape Ethical AI Dataset Infrastructure",
    stack: "Python · MongoDB",
    bullets: [
      "Implemented SHA-256 and perceptual hashing with Hamming-distance search.",
      "Added MongoDB role permissions and audit logs for dataset access.",
    ],
  },
];

export const skillGroups = [
  { label: "Languages", items: "Python, TypeScript, Bash" },
  {
    label: "Robotics",
    items: "ArduPilot, Cube Orange Plus, Raspberry Pi 5, sensor integration, 77 GHz radar",
  },
  {
    label: "Simulation",
    items: "N-body and orbital mechanics, Leapfrog, RK4, Wisdom-Holman, numerical methods",
  },
  { label: "Perception", items: "Computer vision, object detection, photogrammetry, edge inference" },
  { label: "Practice", items: "Linux, Git, LaTeX, MongoDB, NASA-style proposal writing and peer review" },
];

export const honors = [
  "QWER Hacks @ UCLA — Best Idea; Best Use of MongoDB (Inkscape Ethical AI Dataset)",
  "NASA Community College Aerospace Scholars (NCAS)",
];
