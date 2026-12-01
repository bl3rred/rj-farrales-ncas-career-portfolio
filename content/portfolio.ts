/**
 * Single source of truth for every word rendered on the site and in the PDF.
 * Copy is transcribed from the approved content brief. Do not paraphrase.
 */

export type Status = "ongoing" | "completed";

export interface Skill {
  name: string;
  evidence: string;
  taxonomy: string;
  optional?: boolean;
}

export interface Experience {
  id: string;
  title: string;
  org: string;
  dates: string;
  status: Status;
  statusLabel: string;
  description: string;
  alignment: string;
  diagram?: { src: string; alt: string; caption: string };
}

export interface Reference {
  id: number;
  label: string;
  detail: string;
  href?: string;
  extraHrefs?: { label: string; href: string }[];
}

export interface Center {
  name: string;
  focus: string;
}

export interface SectionMeta {
  id: string;
  index: string;
  title: string;
  nav: string;
}

export const sections: SectionMeta[] = [
  { id: "summary", index: "01", title: "Executive Summary", nav: "Summary" },
  { id: "skills", index: "02", title: "Technical Skills", nav: "Skills" },
  { id: "work", index: "03", title: "Experiences and Projects", nav: "Work" },
  { id: "resume", index: "04", title: "Resume", nav: "Resume" },
  { id: "pathway", index: "05", title: "NASA Career Pathway Alignment", nav: "Pathway" },
  { id: "references", index: "06", title: "References", nav: "Refs" },
];

export const profile = {
  name: "RJ Farrales",
  fullName: "Roland (RJ) Farrales",
  tagline: "Mt. San Jacinto College → B.S. Aerospace Engineering",
  location: "Temecula, California",
  targetRole: "Guidance, navigation and control",
  // No email address was supplied with the source material, and inventing one
  // would be a fabrication. Add it here and it appears in the footer, the
  // print letterhead and the terminal's contact command automatically.
  email: "",
  linkedin: "https://www.linkedin.com/in/roland-farrales-0aa69a376",
  github: "https://github.com/bl3rred",
};

export const summary = [
  "I am an aerospace engineering student at Mt. San Jacinto College, completing an A.S. in Mathematics before transferring in May 2027 into a B.S. in Aerospace Engineering. My target is guidance, navigation and control for uncrewed aerospace vehicles.",
  "My engineering work has been autonomous flight. As co-founder and lead engineer of Aerotype Developmental Systems since June 2025, I lead design and system integration for a GPS-denied, off-grid modular drone platform, and secured more than $2,000 in funding and hardware support from ArduPilot and Hexsoon. In August 2025 I built an onboard detection module that runs object detection on a Raspberry Pi 5 and feeds detections into companion-computer telemetry for mapping. I also built a multi-drone simulation and a test bench for ground validation.",
  "Through NASA L'SPACE NPWEE I work on an interdisciplinary team writing a NASA-style proposal, and I am trained as a peer proposal reviewer. In July 2026 I became Local Lead for the NASA International Space Apps Challenge in Temecula, and I am President of EagleBuilds, the MSJC technology and engineering organization that co-hosted MLH's Hacktoberfest Hack Day in October 2026.",
  "Autonomy, sensing and navigation sit in NASA's Research and Technology Mission Directorate;[3] my experience maps to the Agency's autonomy, GN&C and sensor taxonomy areas. I am applying for a Summer 2027 NASA OSTEM internship, due March 1, 2027, in autonomy, flight software or systems test.[4]",
];

export const skills: Skill[] = [
  {
    name: "ArduPilot autopilot configuration",
    evidence:
      "Configured autopilot and mission parameters and integrated sensors on the Aerotype platform.",
    taxonomy: "TX17 GN&C",
  },
  {
    name: "Simulation and modeling",
    evidence:
      "Ran a discrete-time multi-drone simulation and benchmarked a sequencing policy against historical FAA data with delay, throughput and utilization metrics.",
    taxonomy: "TX11 · TX16",
  },
  {
    name: "Edge AI on Raspberry Pi 5",
    evidence:
      "Built the August 2025 detection module: capture, inference and telemetry hand-off under low connectivity.",
    taxonomy: "TX02 · TX08",
  },
  {
    name: "Computer vision and object detection",
    evidence:
      "Deployed open-source detection models on drone-platform imagery; built the coyote-detection application.",
    taxonomy: "TX08 · TX10",
  },
  {
    name: "Systems integration and ground test",
    evidence:
      "Built a UAV test bench for flight-control and stability evaluation before field testing.",
    taxonomy: "TX10 · TX15",
  },
  {
    name: "Technical documentation and proposal review",
    evidence:
      "Authored NPWEE quad charts, shell document and proposal; trained as a peer proposal reviewer.",
    taxonomy: "NASA PROCESS",
  },
  {
    name: "Python for simulation and data pipelines",
    evidence:
      "Wrote the orbital-yc benchmark, the wildfire-risk backend and the swarm-simulation automation and logging.",
    taxonomy: "TX11",
    optional: true,
  },
  {
    name: "Photogrammetry and 3D reconstruction",
    evidence:
      "Stitched captured frames into a coarse 3D map from the detection module.",
    taxonomy: "TX08",
    optional: true,
  },
];

export const experiences: Experience[] = [
  {
    id: "aerotype",
    title: "Aerotype Developmental Systems",
    org: "Co-Founder / Lead Engineer",
    dates: "June 2025 - present",
    status: "ongoing",
    statusLabel: "ONGOING · PROTOTYPE STAGE",
    description:
      "Co-founded Aerotype Developmental Systems in June 2025 and lead design and system integration for a GPS-denied, off-grid modular drone platform. Secured more than $2,000 in funding and hardware support from ArduPilot and Hexsoon. Led outreach to UCSD GIS and UCLA UAS for field testing.",
    alignment:
      "Tests the autonomy, sensing and integration work NASA needs for uncrewed vehicles. GPS-denied flight is a core TX10 autonomy and TX17 GN&C problem. NASA engineers are expected to take a holistic systems view across hardware and software.[2]",
    diagram: {
      src: "/aerotype-diagram.svg",
      alt: "Block diagram showing an airframe and autopilot connected to a companion computer, camera payload, telemetry radio and ground station.",
      caption:
        "System block diagram: airframe, autopilot, companion computer, camera payload, telemetry, ground station. Conceptual architecture of the platform under development.",
    },
  },
  {
    id: "frost",
    title: "NASA L'SPACE NPWEE — FROST",
    org: "Project Manager, FROST concept",
    dates: "September 2026 - present",
    status: "ongoing",
    statusLabel: "ONGOING · ACADEMY STARTED SEPT 2026",
    description:
      "Selected for NASA L'SPACE NPWEE in September 2026, a NASA-funded proposal academy.[8] Serve as project manager for a team developing FROST, an aircraft icing prediction and shedding concept. Contribute to research, proposal development and NASA-style peer review.",
    alignment:
      "Icing degrades lift and control, placing FROST in flight-vehicle and thermal-management territory. The academy mirrors how NASA solicits, writes and scores technology proposals. Reviewer training builds evaluation literacy NASA uses to select technology.",
  },
  {
    id: "detection",
    title: "Onboard AI Detection Module",
    org: "Project, Aerotype platform",
    dates: "August 2025",
    status: "completed",
    statusLabel: "COMPLETED · AUGUST 2025",
    description:
      "Built a Raspberry Pi 5 object-detection module for drone platforms in August 2025. Implemented real-time capture and inference for low-connectivity field testing. Fed detections into companion-computer telemetry for mapping and stitched frames into a coarse 3D map via photogrammetry.",
    alignment:
      "Onboard perception lets a vehicle work without a live datalink, central to TX10 situational awareness and TX08 sensing. Edge deployment forces power, thermal and latency tradeoffs that mirror flight-computing limits. Directly relevant to autonomy and sensor-integration roles.",
  },
];

export const contactNote = "Email available on request via LinkedIn.";

export const resume = {
  available: true as const,
  note: "One page. The same content is available as a standalone PDF from the console.",
};

export const pathway = {
  paragraphs: [
    "My coursework and project work point at one target: guidance, navigation and control for uncrewed aerospace vehicles, with flight software as the adjacent path.",
    "The fundamentals come from the MSJC sequence. Calculus and differential equations model vehicle motion and the dynamics a controller has to stabilize. Linear algebra is the mathematics underneath state estimation, coordinate transforms and gain design. Physics supplies the dynamics and the sensor physics. Programming turns all of it into simulation I can test before hardware exists.",
    "The project work is where I have applied it: configuring an ArduPilot autopilot, building a camera payload that runs inference on a companion computer, and benchmarking a sequencing policy against historical operational data.",
    "NASA's Research and Technology Mission Directorate carries aeronautics, space technology and the communications and navigation systems every mission depends on.[3] At center level, this work is concentrated in groups I can name: Ames' Advanced Control and Evolvable Systems group researches intelligent GN&C, trajectory planning and avionics architectures;[10] Langley's Intelligent Flight Systems Division works on aircraft stability and control, system identification and assurance of software-intensive flight systems;[10] Armstrong runs Resilient Autonomy research on autonomous aircraft and runtime assurance.[10] My experience maps to NASA's autonomy (TX10), GN&C (TX17), sensors (TX08) and flight computing (TX02) taxonomy areas.[5]",
    "I am not yet qualified for a professional aerospace engineering position. The role requires the bachelor's degree,[1] and I am completing it. The remaining development is specific: aerodynamics, flight mechanics and stability and control; control theory applied to a real vehicle with state-space models and feedback design; verification and validation practice with requirements traceability. My next step is a Summer 2027 NASA OSTEM internship, which requires a 3.0 GPA and closes March 1, 2027,[4] in autonomy, flight software or systems test.",
  ],
  targetRole: "Guidance, Navigation and Control engineer",
  directorate: "Research and Technology Mission Directorate",
  centers: [
    { name: "Ames Research Center", focus: "Advanced Control and Evolvable Systems: intelligent GN&C, trajectory planning, avionics architectures" },
    { name: "Langley Research Center", focus: "Intelligent Flight Systems: stability and control, system identification, software-intensive system assurance" },
    { name: "Armstrong Flight Research Center", focus: "Resilient Autonomy: autonomous aircraft, runtime assurance, certification research" },
  ] as Center[],
  taxonomy: ["TX10 Autonomy", "TX17 GN&C", "TX08 Sensors", "TX02 Flight Computing"],
  nextStep: "Summer 2027 NASA OSTEM internship · 3.0 GPA · closes 1 March 2027",
  chain: [
    { label: "Community college coursework", detail: "Calculus, differential equations, linear algebra, physics" },
    { label: "Engineering fundamentals", detail: "Dynamics, estimation, control, numerical methods" },
    { label: "Technical skills", detail: "Autopilot configuration, simulation, edge inference, integration and test" },
    { label: "Engineering projects", detail: "Aerotype, FROST/NPWEE, onboard detection module" },
    { label: "NASA workforce needs", detail: "Autonomy, GN&C, sensing and flight computing across R&T" },
    { label: "Aerospace career", detail: "GNC engineer for uncrewed aerospace vehicles" },
  ],
};

export const references: Reference[] = [
  {
    id: 1,
    label: "O*NET OnLine",
    detail:
      "Aerospace Engineers (17-2011.00): occupation definition, task list, job zone and preparation requirements.",
    href: "https://www.onetonline.org/link/summary/17-2011.00",
  },
  {
    id: 2,
    label: "NASA",
    detail:
      "Careers in Engineering: engineering disciplines hired, and the systems-view expectation for aerospace engineers.",
    href: "https://www.nasa.gov/careers/engineering/",
  },
  {
    id: 3,
    label: "NASA",
    detail:
      "Mission Directorates: the four directorates and the scope of the Research and Technology Mission Directorate.",
    href: "https://www.nasa.gov/directorates/",
  },
  {
    id: 4,
    label: "NASA",
    detail:
      "Internship Programs: OSTEM and Pathways eligibility, GPA requirements and application timing.",
    href: "https://www.nasa.gov/learning-resources/internship-programs/",
  },
  {
    id: 5,
    label: "NASA",
    detail:
      "2024 NASA Technology Taxonomy: definitions for TX02, TX08, TX10, TX11, TX17 and related areas.",
    href: "https://www.nasa.gov/otps/2024-nasa-technology-taxonomy/",
  },
  {
    id: 6,
    label: "NASA",
    detail: "Resume Tips: the CAR method and federal resume length requirements.",
    href: "https://www.nasa.gov/wp-content/uploads/2023/06/nasa-resume-tips-brochure.pdf",
  },
  {
    id: 7,
    label: "NASA / Institute of Competition Sciences",
    detail:
      "NCAS Student Challenge official rules: submission requirements, evaluation criteria and formatting rules.",
    href: "https://nasa-ncas.org/student-rules",
  },
  {
    id: 8,
    label: "NASA L'SPACE Program",
    detail:
      "NPWEE proposal academy and program FAQ: academy structure, Marshall Space Flight Center sponsorship, and the program's guidance that participation is professional development rather than an internship.",
    href: "https://lspace.asu.edu/proposal-writing-academy",
    extraHrefs: [{ label: "FAQ", href: "https://lspace.asu.edu/faq" }],
  },
  {
    id: 9,
    label: "NASA International Space Apps Challenge",
    detail: "Local Lead role definition and responsibilities.",
    href: "https://www.spaceappschallenge.org/blog/why-you-should-become-a-nasa-space-apps-local-lead/",
  },
  {
    id: 10,
    label: "NASA center research groups",
    detail:
      "Ames Research Center, Advanced Control and Evolvable Systems group; Langley Research Center, Intelligent Flight Systems Division; Armstrong Flight Research Center, Autonomous Systems.",
    href: "https://www.nasa.gov/intelligent-systems-division/autonomous-systems-and-robotics/asr-research-groups/",
    extraHrefs: [
      { label: "Langley IFS", href: "https://www.nasa.gov/langley/research-directorate/intelligent-flight-systems/" },
      { label: "Armstrong", href: "https://www.nasa.gov/centers-and-facilities/armstrong/autonomous-systems/" },
    ],
  },
];

export const aiDisclosure =
  "AI use: I used ChatGPT and Claude to research NASA career resources, to help structure and draft the written sections of this portfolio, and to help write the website code. I verified every claim about my own experience and edited all text; the engineering work described is my own.";

export const conceptualNotice =
  "Conceptual visualization — a generic multirotor over terrain. Not flight data, not Aerotype telemetry, and not a representation of measured performance.";
