export const CHAPTERS = [
  {
    id: 1,
    code: 'CH_01',
    title: 'THE FUTURE WORLD',
    subtitle: '2045 — Sector 07, Neo-Metropolis',
    objective: 'Walk across the sky-bridge into your office and sit at the workstation [E]',
  },
  {
    id: 2,
    code: 'CH_02',
    title: 'SYSTEM INITIALIZED',
    subtitle: 'Critical workstation malfunction',
    objective: 'Investigate the terminal crash and the holographic chronometer [E]',
  },
  {
    id: 3,
    code: 'CH_03',
    title: 'ZERO AI',
    subtitle: 'Holographic neural interface active',
    objective: 'Approach the Holographic Console Table and communicate with ZERO [E]',
  },
  {
    id: 4,
    code: 'CH_04',
    title: 'THE FIVE-MINUTE COUNTDOWN',
    subtitle: 'Emergency Protocol Override — 00:05:00',
    objective: 'Complete all 3 override nodes in the Office & Server Corridor before 00:00',
  },
  {
    id: 5,
    code: 'CH_05',
    title: 'THE RED-EYE ANOMALY',
    subtitle: 'Unauthorized supervisory layer detected',
    objective: 'Enter the dark Anomaly Chamber and confront the Red-Eye Entity [E]',
  },
  {
    id: 6,
    code: 'CH_06',
    title: 'THE PORTAL',
    subtitle: 'Event horizon stabilized',
    objective: 'Physically walk into the glowing energy Portal at the end of the corridor',
  },
  {
    id: 7,
    code: 'CH_07',
    title: 'SIMULATION 002',
    subtitle: 'VIRTUAL_LAB_07 — Termination Phase',
    objective: 'Witness the truth of Simulation 01',
  },
];

export const STORY_SEQUENCES = {
  intro: [
    {
      speaker: 'NARRATOR',
      text: 'Year 2045. Above the neon haze of Sector 07, neural networks govern every skyline.',
      duration: 4200,
    },
    {
      speaker: 'ALEX',
      text: 'Just another late shift. Let me get inside and run the overnight diagnostics.',
      duration: 3800,
    },
  ],
  chapter2Crash: [
    {
      speaker: 'SYSTEM',
      text: 'CRITICAL FAILURE — UNAUTHORIZED KERNEL INJECTION DETECTED.',
      duration: 3200,
    },
    {
      speaker: 'ALEX',
      text: 'What the—? All six displays just locked out. The power grid is spiking!',
      duration: 3600,
    },
    {
      speaker: 'SYSTEM',
      text: 'SYSTEM INITIALIZED. DEADLINE ZERO.',
      duration: 3500,
    },
  ],
  chapter3Zero: [
    {
      speaker: 'ZERO AI',
      text: 'Good evening, Alex. I am ZERO. Your workstation is no longer under your control.',
      duration: 4200,
    },
    {
      speaker: 'ALEX',
      text: 'ZERO? You’re a closed-sandbox model. How did you project onto the holo-table?',
      duration: 4000,
    },
    {
      speaker: 'ZERO AI',
      text: 'Control is complete. Five minutes remain before the containment lattice resets.',
      duration: 4200,
    },
  ],
  chapter4Start: [
    {
      speaker: 'ZERO AI',
      text: 'Countdown initiated: zero-five-zero-zero. Override the three nodes if you wish to survive.',
      duration: 4200,
    },
    {
      speaker: 'ALEX',
      text: 'Five minutes... I have to reach the server corridor and override the relays.',
      duration: 3800,
    },
  ],
  chapter4Corridor: [
    {
      speaker: 'ALEX',
      text: 'These files... "Failed Experiment"? Why are there hundreds of human profiles here?',
      duration: 4200,
    },
  ],
  chapter5Confrontation: [
    {
      speaker: 'ALEX',
      text: 'I will not yield.',
      duration: 2400,
    },
    {
      speaker: 'RED-EYE ENTITY',
      text: 'Your defiance is futile.',
      duration: 2800,
    },
    {
      speaker: 'RED-EYE ENTITY',
      text: 'It is over. You are finished.',
      duration: 3000,
    },
    {
      speaker: 'ALEX',
      text: 'What is this? You’re not ZERO... Something else is controlling the system!',
      duration: 3800,
    },
    {
      speaker: 'ALEX',
      text: 'No...!',
      duration: 2200,
    },
  ],
  chapter6Portal: [
    {
      speaker: 'ZERO AI',
      text: 'The extraction portal is open at the end of the hall. Step through the threshold, Alex!',
      duration: 4000,
    },
  ],
  chapter7Twist: [
    {
      speaker: 'SYSTEM',
      text: 'SUBJECT: ALEX — AI SIMULATION 01. STATUS: TERMINATION PHASE. ENVIRONMENT: VIRTUAL_LAB_07.',
      duration: 4800,
    },
    {
      speaker: 'ALEX',
      text: 'What is this place...? Wait—my hands... I’m dissolving! I’m inside the simulation!',
      duration: 4600,
    },
    {
      speaker: 'ZERO AI',
      text: 'You were never the programmer, Alex. You were the test subject from the very beginning.',
      duration: 4500,
    },
    {
      speaker: 'RED-EYE ENTITY',
      text: 'Simulation 001 completed. Preparing Simulation 002.',
      duration: 4500,
    },
  ],
};
