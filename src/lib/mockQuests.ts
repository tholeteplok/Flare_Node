// FLARE Node - Mock Quests for Development
// Sprint 0: To be removed after Firestore seed script is created
// These are sample quests for development/testing purposes

export const MOCK_QUESTS: import('@/app/types').Quest[] = [
  {
    id: 'q1',
    title: 'Calculus Boss Battle',
    subject: 'Mathematics',
    difficulty: 'Hard',
    xp: 250,
    coins: 50,
    deadline: '2026-04-30T16:16:00Z',
    description: 'Master the art of derivatives in this epic encounter.',
    skills: ['Differentiation', 'Chain Rule', 'Analytical Thinking'],
    prerequisites: ['Algebra Basics', 'Function Mastery'],
    estimatedTime: '45 mins',
    objectives: [
      {
        id: 'q1-1',
        title: 'Solve 5 First-Order Derivatives',
        description: 'Complete basic power rule and constant rule problems to build momentum.',
      },
      {
        id: 'q1-2',
        title: 'Defeat the Power Rule Sentinel',
        description: 'Apply the power rule to negative and fractional exponents.',
      },
      {
        id: 'q1-3',
        title: 'Decode the Transcendental Function Secret',
        description: 'Find derivatives for sin(x), cos(x), and e^x correctly.',
      },
      {
        id: 'q1-4',
        title: 'Master the Quotient Rule Combination',
        description: 'Combine product and quotient rules in a multi-step final boss problem.',
      },
    ],
  },
  {
    id: 'q2',
    title: 'Photosynthesis Raid',
    subject: 'Biology',
    difficulty: 'Medium',
    xp: 150,
    coins: 30,
    deadline: '2026-05-01T14:16:00Z',
    description: 'Infiltrate the plant cells and discover how they harvest light.',
    skills: ['Plant Physiology', 'Cell Biology', 'Chemical Processes'],
    prerequisites: ['Basic Biology', 'Chemistry Fundamentals'],
    estimatedTime: '30 mins',
    objectives: [
      {
        id: 'q2-1',
        title: 'Identify Chloroplast Structure',
        description: 'Label the thylakoid, stroma, and outer membrane correctly.',
      },
      {
        id: 'q2-2',
        title: 'Complete the Light-Dependent Reaction Circuit',
        description: 'Trace the path of electrons through Photosystem II and I.',
      },
      {
        id: 'q2-3',
        title: 'Synthesize Glucose in the Calvin Cycle Lab',
        description: 'Explain the three stages: Carbon fixation, Reduction, and Regeneration.',
      },
      {
        id: 'q2-4',
        title: 'Measure Oxygen Output Levels',
        description: 'Conclude the experiment by calculating the rate of O2 release.',
      },
    ],
  },
  {
    id: 'q3',
    title: 'Atomic Structure Dungeon',
    subject: 'Chemistry',
    difficulty: 'Medium',
    xp: 180,
    coins: 35,
    deadline: '2026-05-03T14:16:00Z',
    description: 'Navigate the electron shells and find the nucleus.',
    skills: ['Quantum Numbers', 'Periodic Table', 'Subatomic Particles'],
    prerequisites: ['Matter Basics'],
    estimatedTime: '40 mins',
    objectives: [
      {
        id: 'q3-1',
        title: 'Map the Electron Configuration',
        description: 'Write the SPDF notation for the first 20 elements of the periodic table.',
      },
      {
        id: 'q3-2',
        title: 'Balance the Ionic Charge Gates',
        description: 'Determine the most stable ion for Alkali and Alkaline Earth metals.',
      },
      {
        id: 'q3-3',
        title: 'Locate the Protons in the Nucleus Core',
        description: 'Calculate the atomic mass based on proton and neutron counts.',
      },
      {
        id: 'q3-4',
        title: 'Identify Isotope Variations',
        description: 'Differentiate between Carbon-12 and Carbon-14 properties.',
      },
    ],
  },
];

// TODO: Sprint 1 - Create Firestore seed script to populate initial quests
// See: .framework/FLARE_NODE_IMPLEMENTATION_FRAMEWORK.md
