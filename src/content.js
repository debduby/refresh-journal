// All of REFRESH's program content lives here, so Deb's wording can be
// updated in one place each semester.

// ---- Program calendar (Spring 2027) -------------------------------------
// Confirmed by Evan, Dec 20 2026. Accountability Mondays run weekly from part2 to end.
export const PROGRAM = {
  name: 'Spring 2027',
  doorsOpen: '2027-01-04',
  welcomeWeek: '2027-01-10',
  part1: '2027-01-15',
  part2: '2027-01-25',
  month2: '2027-02-15',
  month3: '2027-03-15',
  month4: '2027-04-05',
  end: '2027-04-26',
}

export const GROUPS = ['Foundations 1', 'Foundations 2', 'Grad Team', 'Indie']
// Groups that were renamed; old profiles are moved to the new name.
export const RENAMED_GROUPS = { Solo: 'Indie' }
export const isF1 = (group) => group === 'Foundations 1'

// Road map stops, in order. `date` drives "You are here".
export const STOPS = [
  {
    date: PROGRAM.doorsOpen,
    label: 'Jan 4–9',
    title: 'Enrollment',
    detail: 'Doors open to new members.',
  },
  {
    date: '2027-01-10',
    label: 'Sun 1/10',
    title: 'Program begins',
    detail:
      'Teams form and meet. Introduce yourself, meet your team and team leader, read the materials and get comfy on the platform.',
  },
  {
    date: PROGRAM.part1,
    label: 'Fri 1/15',
    title: 'Part 1 + Month 1 habits begin',
    detail:
      'Sleep: aim for 7–9 hours a night, in bed around 10pm.\nDaily activity: 30–60 minutes of movement a day. This is not the same as formal exercise.\nYour Part 1 food journal opens today.',
  },
  {
    date: PROGRAM.part2,
    label: 'Mon 1/25',
    title: 'Part 2 begins',
    detail: 'First Accountability Monday check-in. They continue every Monday through graduation.\nMissed a Monday post? Integrity Tuesday is the next day.\nYour Part 2 journal opens for adding foods back.',
  },
  {
    date: PROGRAM.month2,
    label: 'Mon 2/15',
    title: 'Month 2 habits begin',
    detail:
      'Tracking: export your Blueprint into a tracking app or pen and paper, and practice tracking calories, macronutrients and fiber.',
  },
  {
    date: PROGRAM.month3,
    label: 'Mon 3/15',
    title: 'Month 3 habits begin',
    detail: 'Strength training: begin a routine for your skill level and goals.\nWater: start tracking water.',
  },
  {
    date: PROGRAM.month4,
    label: 'Mon 4/5',
    title: 'Month 4 habits begin',
    detail: 'Review any habits from Months 1–3, or choose 2 new habits from the Masters list.',
  },
  {
    date: PROGRAM.end,
    label: 'Mon 4/26',
    title: 'Graduation!',
    detail: 'Last Accountability Monday. Final reflections, badges and your certificate.',
  },
]

export const MONTH_STARTS = [PROGRAM.part1, PROGRAM.month2, PROGRAM.month3, PROGRAM.month4]

// ---- Tracks -----------------------------------------------------------------
// Each member is on one track (their group). Every new member starts in
// Foundations 1, the only track that does the Part 1–3 food work and the
// Blueprint. For each month, a track lists its habits: a name is set by the
// program, '' means the member chooses that habit.
const OWN = ['', '']
const TEAM = ['Team decision 1', 'Team decision 2']
export const isTeamDecision = (h) => TEAM.includes(h)
export const TRACKS = {
  'Foundations 1': {
    food: true,
    months: { 1: ['Sleep 7–9 hours', 'Daily activity 30–60 min'], 2: ['Tracking', ''], 3: ['Strength training', 'Water'], 4: OWN },
  },
  'Foundations 2': {
    months: { 1: ['3 and 7'], 2: ['Food triggers + game plan'], 3: ['Unpacking tendencies'], 4: OWN },
  },
  // The team votes on two habits each month (Months 1–3). Members can note
  // what the team decided; the check-in names stay fixed.
  'Grad Team': { team: true, months: { 1: TEAM, 2: TEAM, 3: TEAM, 4: OWN } },
  Indie: { months: { 1: OWN, 2: OWN, 3: OWN, 4: OWN } },
}
export const presetHabits = (grp, m) => TRACKS[grp]?.months[m] || OWN
export const hasFoodWork = (grp) => !!TRACKS[grp]?.food
// Deb (group "Coach") sees every part of the member app.
export const seesFood = (grp) => hasFoodWork(grp) || grp === 'Coach'
// How much of the food work a member does: 3 = Parts 1–3 and the Blueprint
// (Foundations 1). Other tracks can opt in to 1 (Part 1 only) or 2 (Parts 1
// and 2), saved in their 'settings/food' entry; 0 = habits only.
export const foodPartsFor = (grp, chosen) => (seesFood(grp) ? 3 : Number(chosen) || 0)
export const FOOD_CHOICES = [
  [1, 'Part 1', 'The 10-day reset, Jan 15–24'],
  [2, 'Parts 1 and 2', 'The 10-day reset, then adding foods back, Jan 15–Feb 14'],
  [0, 'No thanks', 'I’m focusing on my habits'],
]

// ---- Accountability Monday and Integrity Tuesday ---------------------------
// Integrity Tuesday starts the day after the first Accountability Monday. It's
// for members who missed their Monday post: they do one of these instead.
export const INTEGRITY_OPTIONS = [
  'Donate to a charity of my choice and post the receipt',
  'Share a recipe I love',
  'Share a life hack that helps everyone',
]
export const INTEGRITY_WHERE = 'Post it on the main page of the REFRESH Mighty Networks group.'
export const isTeam = (grp) => !!TRACKS[grp]?.team

// How a habit is practiced. 'daily': tap to check in. 'hunger': the "3 and 7"
// meal log (checks in the day automatically). 'worksheet': a page the member
// works on during the month.
const HABIT_KINDS = { '3 and 7': 'hunger', 'Food triggers + game plan': 'worksheet', 'Unpacking tendencies': 'worksheet' }
export const habitKind = (name) => HABIT_KINDS[name] || 'daily'
export const HABIT_HELP = {
  '3 and 7': 'Rate your hunger from 1 to 10 at each meal. Start eating at about a 3 and stop at about a 7.',
  'Food triggers + game plan': 'Spot the situations that knock you off course, and plan for them ahead of time.',
  'Unpacking tendencies': 'Overworking, people-pleasing, perfectionism, codependency, fawning: notice which ones drive your choices, and build a game plan.',
}

// The 1–10 hunger scale for "3 and 7".
export const HUNGER_SCALE = { 1: 'Starving', 3: 'Hungry', 5: 'Neutral', 7: 'Satisfied', 10: 'Stuffed' }

// Road map wording for tracks without the Part 1–3 food work, keyed by stop date.
const habitStop = (m) => ({
  'Grad Team': { detail: `Your team votes on two habits for Month ${m}. Check them in each day as Team decision 1 and Team decision 2.` },
  Indie: { detail: `Write in your own two habits for Month ${m}, then check them in each day.` },
})
const TRACK_STOPS = {
  [PROGRAM.part1]: {
    title: 'Month 1 habits begin',
    'Foundations 2': { detail: 'Month 1 habit: "3 and 7". Rate your hunger from 1 to 10 at each meal. Start eating at about a 3 and stop at about a 7.' },
    ...habitStop(1),
  },
  [PROGRAM.part2]: {
    title: 'First Accountability Monday',
    all: { detail: 'Check in with your team. Accountability Mondays continue every Monday through graduation.\nMissed a Monday post? Integrity Tuesday is the next day.' },
  },
  [PROGRAM.month2]: {
    'Foundations 2': { detail: 'Month 2 habit: food triggers and a game plan. Spot the situations that knock you off course, and plan for them.' },
    ...habitStop(2),
  },
  [PROGRAM.month3]: {
    'Foundations 2': { detail: 'Month 3 habit: unpacking tendencies. Overworking, people-pleasing, perfectionism, codependency, fawning: see which ones drive your choices, and build a game plan.' },
    ...habitStop(3),
  },
}
export function stopFor(stop, grp) {
  if (hasFoodWork(grp) || grp === 'Coach') return stop
  const o = TRACK_STOPS[stop.date]
  if (!o) return stop
  return { ...stop, ...(o.title ? { title: o.title } : {}), ...(o.all || {}), ...(o[grp] || {}) }
}

export const GRAD_HABIT_OPTIONS = [
  'White stuff boundaries',
  'Alcohol boundaries',
  'No calories after 8pm',
  'Device boundaries',
  'Mindfulness practice',
  'Flexibility or cardio routine',
  'Healthy boundaries',
  'Cultivate a hobby',
  'Fun!',
  'Snacking',
  'Asking for help',
  'Saying no',
]

// ---- Food journals ---------------------------------------------------------
export const PART1_INTRO =
  'For the next 10 days, take two minutes each evening. Jot down what you ate, tap what you noticed, and write one thing you learned. No measuring, no counting. Each day builds on the one before.'

export const NOTICE_CHIPS = ['Hunger', 'Fullness', 'Energy', 'Cravings', 'Digestion', 'Mood', 'Sleep']

// One question a day. Days 1–3 notice, 4–6 look for patterns, 7–9 decide
// what to test or keep, Day 10 sums up.
export const PART1_PROMPTS = [
  'What did you notice about your hunger today?',
  'When did you feel your best today, and what had you eaten?',
  'Did anything you ate leave you feeling off? What was it?',
  'What pattern is starting to show up?',
  'How did your energy follow your meals today?',
  'When did cravings show up, and what was going on around them?',
  'What do you want to test or keep doing tomorrow?',
  'Which foods are clearly working for you?',
  'What has surprised you most so far?',
  'What do you now know about your body that you didn’t know 10 days ago?',
]

export const PART2_INTRO =
  'Record your Part 2 foods and beverages and your overall observations as you slowly add them back into your diet.'

export const DAY_NOTES = ['Mood', 'Energy level', 'Cravings', 'Digestion', 'Quality of sleep the night before']

export const MINDFUL_PROMPTS = [
  'Did I eat when I was hungry today or for other reasons?',
  'If I ate for other reasons, can I identify an emotion that I was feeling?',
  'Did I stop eating at a satiation level of 7 out of 10?',
  'Did I try a NEW food today?',
  'Did my choices work for me today?',
  'Did I enjoy what I ate?',
]

export const BLUEPRINT_QUESTIONS = [
  'What Part 1 foods worked for you?',
  'What Part 2 foods worked for you?',
  'What Part 1 and Part 2 foods did not work for you, and how would you like to incorporate them (or not)?',
]

// ---- Habit worksheet -------------------------------------------------------
export const HABIT_PLAN_FIELDS = [
  ['plan', 'My specific plan'],
  ['obstacles', 'Challenges and obstacles I am already aware of'],
  ['solutions', 'Proactive solutions and backup plan'],
  ['supports', 'Additional supports'],
]

// ---- Badges ----------------------------------------------------------------
export const BADGES = [
  { id: 'sleep', name: 'Sleep', icon: 'moon' },
  { id: 'activity', name: 'Daily Activity', icon: 'walk' },
  { id: 'tracking', name: 'Tracking', icon: 'note' },
  { id: 'strength', name: 'Strength Training', icon: 'dumbbell' },
  { id: 'water', name: 'Water', icon: 'drop' },
  { id: 'mindfulness', name: 'Mindfulness', icon: 'heart' },
  { id: 'device', name: 'Device Detox', icon: 'phone' },
  { id: 'flexibility', name: 'Flexibility', icon: 'stretch' },
  { id: 'detox30', name: '30 Day Detox', icon: 'leaf' },
  { id: 'after8', name: 'No Eating After 8', icon: 'clock' },
  { id: 'fun', name: 'Fun!!!', icon: 'star' },
]

// ---- Monthly reflections ----------------------------------------------------
// `for`: 'all' | 'f1' (Foundations 1) | 'adv' (Foundations 2, Grad Team, Indie)
const COMPETENCY = {
  title: 'Competency check',
  for: 'all',
  intro:
    'Foundations 1: claim competency badges for this month’s habits and add them to your certificate.\nFoundations 2, Grad Team and Indie: design a badge that represents the habits or skills you have developed, share it with your team or community, and add it to your certificate.',
  prompts: [],
  badges: true,
}

export const REFLECTIONS = [
  {
    key: 'm1-start',
    month: 1,
    when: 'start',
    title: 'As you begin Month 1',
    intro:
      'In Part 1, we take what we THINK we know about food and our bodies, flip it upside down, turn it sideways, and examine it in a new light. We create space to set down preconceived notions, old scar tissue, and, as we love to say, diet mindf+ckery.\n\nWe are cultivating awareness of the physical and emotional sensations associated with hunger, satiation, and being overly full. THIS IS RADICAL, COURAGEOUS, LIFE-CHANGING WORK!',
    sections: [
      {
        title: 'All groups',
        for: 'all',
        prompts: [
          'How do you distinguish between physical and emotional hunger?',
          'How do you distinguish between satiation and stuffed?',
          'What physical sensations, thoughts, or emotions accompany physical hunger vs emotional hunger? What about satiation vs stuffed?',
          'What has it been like to experiment with new or formerly shunned foods? Are you beginning to question any long-standing beliefs or assumptions about food?',
          'As you slow down, experiment, and tune in, what new, familiar, or surprising emotions, sensations, or patterns are emerging? Are you relating differently to any of them?',
          'If relevant, what has it been like to FEEL your feelings rather than automatically numbing, distracting, soothing, or rewarding yourself with food or beverages? What needs might you be discovering beneath these behaviors?',
        ],
        outro:
          'All feelings are welcome. Feeling is a gateway to healing, and even our most uncomfortable emotions can offer valuable insight into our needs, beliefs, and behavioral patterns.',
      },
      {
        title: 'Foundations 1',
        for: 'f1',
        prompts: [
          'As you begin incorporating sleep and daily activity, what has been most eye-opening? What are you learning about yourself?',
          'What mindset and tactical shifts would help you make sleep and daily activity priorities in your life?',
          'What obstacles do you anticipate, and how might you proactively address them?',
        ],
      },
      {
        title: 'Foundations 2, Grad Team and Indie',
        for: 'adv',
        prompts: [
          'As you begin incorporating your selected habits, what are you discovering about yourself? Are there any beliefs or stories that need rewriting?',
          'What emotional, mindset, or tactical shifts would help you prioritize these habits this month? Which of these shifts need to extend beyond this semester?',
          'Identify one or two anticipated obstacles and specific strategies for navigating them.',
        ],
      },
    ],
  },
  {
    key: 'm1-end',
    month: 1,
    when: 'end',
    title: 'Month 1 self-reflection',
    intro:
      'Congratulations on completing Month 1! It takes tremendous courage to question familiar beliefs, learn new things, make mistakes, navigate life’s challenges, and continue moving forward. Before we move into Month 2, take a moment to pause, reflect, and digest your experience thus far.',
    sections: [
      {
        title: 'All groups',
        for: 'all',
        prompts: [
          'What initially brought you to REFRESH this semester? Has your understanding of what you want or need from this experience evolved?',
          'Where have you noticed glimmers of personal growth, shifts in mindset, or changes in behavior? Consider even the smallest examples.',
          'How effectively are you creating space in your life for your health and the learning opportunities available here? What might need to be adjusted?',
          'Imagine reaching the end of this semester having made meaningful progress. What would that look and feel like? What might that change ignite in other areas of your life?',
        ],
      },
      COMPETENCY,
    ],
  },
  {
    key: 'm2-start',
    month: 2,
    when: 'start',
    title: 'As you begin Month 2',
    intro:
      'As we continue to acquire new information and practice new behaviors, feelings of resistance, anxiety, doubt, overwhelm, frustration, or confusion may arise. These are common experiences when we move beyond what is familiar. Discomfort does not necessarily mean that something is wrong.\n\nLearning to meet these feelings with kindness and curiosity, rather than automatically reacting to them, is an essential skill in behavioral change. Progress requires courage!',
    sections: [
      {
        title: 'An exercise in emotional awareness',
        for: 'all',
        prompts: [
          'What emotions are most present as you move beyond your comfort zone? Identify up to three without judgment.',
          'Where do you experience these emotions in your body? What physical sensations accompany them: heat, tingling, heaviness, tightness, pulsing, or restlessness? On a scale of 1–10, how intense are they?',
          'If comfortable, spend two to three minutes breathing gently and observing these sensations without attempting to change them. What do you notice? Is there an underlying need that wants to be met?',
          'If you were speaking to a friend experiencing these same emotions, what would you say? Can you offer yourself that same kindness and perspective?',
        ],
        outro:
          'Some ways to speak to your feelings with compassion:\n“Thank you for trying to protect me. I can handle this.”\n“I can feel uncomfortable AND continue moving forward.”\n“I do not need to feel ready to take the next step.”\n“This feeling does not have to dictate my behavior.”',
      },
      {
        title: 'Integrating your habits',
        for: 'all',
        prompts: [
          'As you incorporate your new habits, what are you learning about yourself? Are there any patterns, beliefs, or stories that need further examination?',
          'What emotional, mindset, or tactical shifts would help you prioritize these habits, both this month and in the long term?',
          'What obstacles do you anticipate, and what specific strategies will you practice to navigate them?',
        ],
      },
      {
        title: 'Foundations 1',
        for: 'f1',
        intro:
          'In Month 2, we take our personal Blueprint, our findings from Parts 1 and 2, and integrate it into a science-based framework that supports our individual health goals. This is where mindfulness meets science.',
        prompts: [
          'As you begin gathering information about your food and beverage intake, what has been most interesting or eye-opening? What are you learning about your nutritional needs and eating patterns?',
          'How is your body responding as you integrate the science? Consider your energy, appetite, satiation, digestion, and other relevant health metrics.',
        ],
      },
    ],
  },
  {
    key: 'm2-end',
    month: 2,
    when: 'end',
    title: 'Month 2 self-reflection',
    intro:
      'Congratulations on completing Month 2! Over the past eight weeks, you have been expanding your knowledge, practicing new behaviors, and developing the psychological skills necessary to bridge the gap between KNOWING and DOING. Take a moment to recognize your progress.',
    sections: [
      {
        title: 'All groups',
        for: 'all',
        prompts: [
          'Revisit your reason for enrolling in REFRESH this semester. If your progress were represented by a staircase, how many steps have you climbed? What evidence supports your assessment?',
          'Where have you noticed meaningful shifts in your mindset, behavior, or ability to navigate uncomfortable emotions?',
          'What is one piece of information you have successfully translated into action? What helped you bridge the gap between knowing and doing?',
          'How effectively are you utilizing the learning opportunities, coaching, structure, and community available to you? What would you like to adjust moving forward?',
        ],
      },
      COMPETENCY,
    ],
  },
  {
    key: 'm3-start',
    month: 3,
    when: 'start',
    title: 'As you begin Month 3',
    intro: '',
    sections: [
      {
        title: 'Foundations 1',
        for: 'f1',
        intro:
          'In Month 3, we expand our health practices to include strength training and adequate hydration while continuing to build upon our nutritional and psychological skills.',
        prompts: [
          'As you begin incorporating strength training, what has been most interesting or eye-opening? What are you discovering about your body, your capabilities, and your beliefs about strength training?',
          'As you become more intentional about hydration, what changes, if any, are you noticing in your energy, mood, appetite, digestion, or physical performance?',
          'What mindset, tactical, or environmental shifts would help you make these habits a consistent part of your life?',
        ],
      },
      {
        title: 'Foundations 2, Grad Team and Indie',
        for: 'adv',
        intro:
          'Sometimes, the greatest obstacle to behavioral change is not a lack of knowledge or discipline. It is the perceived conflict between a new behavior and an established belief about who we are or who we believe we can or should be.',
        prompts: [
          'As you incorporate your selected habits, what are you uncovering about yourself?',
          'What recurring tendencies, beliefs, or stories may be interfering with your progress? If you notice any, how can you rewrite the story to be true and supportive?',
          'What emotional, mindset, or tactical shifts would help you prioritize these habits, both this month and in the long term?',
          'Identify one or two anticipated obstacles this month. What specific actions, boundaries, or psychological skills will you practice to navigate them differently?',
        ],
      },
    ],
  },
  {
    key: 'm3-end',
    month: 3,
    when: 'end',
    title: 'Month 3 self-reflection',
    intro:
      'Congratulations on completing Month 3! It takes tremendous courage to examine long-standing patterns, face challenging emotions, remain open to new ideas, ask for and receive coaching, make mistakes, and continue moving forward. THIS IS HOW WE TRANSFORM AND GROW!',
    sections: [
      {
        title: 'All groups',
        for: 'all',
        prompts: [
          'What have you learned about yourself this semester that has made the greatest difference in your path forward?',
          'Where have you noticed at least one NEW positive shift in your personal growth, mindset, or behavior? What evidence can you identify?',
          'Think of a recent experience involving resistance, doubt, fear, frustration, or an unexpected challenge. Rather than automatically shutting down, avoiding, or spiraling as you may have in the past, how did you respond differently? What new skill made that possible?',
          'Where are you noticing that the psychological and behavioral skills you are developing here are positively influencing other areas of your life?',
        ],
        outro:
          'Learning to notice and make space for our FULL selves, our feelings, vulnerabilities, capabilities, and experiences, is enormous.',
      },
      COMPETENCY,
    ],
  },
  {
    key: 'm4-start',
    month: 4,
    when: 'start',
    title: 'As you begin Month 4',
    intro:
      'As we enter the final month of this semester, our focus shifts toward consolidating our learning, strengthening our skills, and creating a sustainable foundation for our health moving forward. The objective is not to become someone who never struggles. It is to become someone who has the knowledge, skills, and resources to navigate those experiences and find their way forward.',
    sections: [
      {
        title: 'All groups',
        for: 'all',
        prompts: [
          'In this final month, what would you be most proud of learning or accomplishing, both psychologically and behaviorally?',
          'What remaining obstacles, tendencies, or challenges need your attention? What skills and strategies have you developed (or do you need to develop) that will help you address them?',
          'Which habits, structures, and sources of support have contributed most significantly to your progress? How can you intentionally integrate these systems into your life beyond this semester?',
        ],
      },
    ],
  },
  {
    key: 'm4-end',
    month: 4,
    when: 'end',
    title: 'Month 4 self-reflection: you did it!',
    intro:
      'WOWOWOWOW!!! YOU DID IT!!!!!! Congratulations on completing this REFRESH semester! Over the past four months, you have invested in your health, expanded your knowledge, challenged established patterns, and developed new skills. Take some time to pause, reflect, and acknowledge not only what you have accomplished, but how you have evolved.',
    sections: [
      {
        title: 'All groups',
        for: 'all',
        prompts: [
          'What is at least ONE critical insight about yourself, your health, your mindset, teamwork, or community that has positively influenced your path forward?',
          'Looking back, describe one mistake, setback, or challenge that you navigated more productively than you might have in the past. What does this reveal about your growth?',
          'Think about where you began this semester, both mentally and physically. What is at least ONE valuable tool you picked up and ONE piece of unnecessary baggage you put down along the way?',
          'What are you most proud of accomplishing? What areas of your health or personal development would benefit from continued attention, practice, or support?',
          'When life inevitably presents new challenges, what will you remind yourself about everything you have learned and everything you are now capable of navigating?',
        ],
      },
      {
        ...COMPETENCY,
        title: 'Final competency check',
        intro:
          COMPETENCY.intro + '\nAcknowledge the skills you have developed and identify those that require continued practice.',
      },
      {
        title: 'A final reflection',
        for: 'all',
        prompts: [],
        intro:
          'Being here and learning to notice, understand, and make space for our FULL selves is enormous. Remaining brave, open, curious, flexible, and vulnerable, especially when we feel challenged, is deeply honorable work. I believe it is our life’s work.\n\nEvery time you honor your own needs, establish a healthy boundary, challenge an unhelpful belief, or demonstrate a healthier way of navigating adversity, you create an opportunity for those around you to do the same. Your growth influences your families, friendships, workplaces, and communities.\n\nCelebrate not only what you have accomplished, but who you are becoming!',
      },
    ],
  },
]

// End-of-month reflections open this many days before the next month starts.
export const END_REFLECTION_LEAD_DAYS = 7
