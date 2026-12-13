// Content pulled from Operations PayScale and Operations TimeScale (Bradly Tabor).

export const CRITERIA_RULES = [
  ['Measurable and documentable.', 'If two managers could score the same person differently, it is not written tight enough yet.'],
  ['Name the evidence.', 'Every line says what goes in the file when it is met. A card with a date, a record in the system, or a person who can show you.'],
  ['Soft skills become behaviors or they stay out.', '"Good attitude" becomes attendance at a stated rate, huddle participation, issues raised before they turned into downtime.'],
  ['Every tier above entry includes teaching.', 'A name, a skill, a sign-off, a date. Not "helps train others."'],
  ['Use outside certs, but the ladder is yours.', 'Certs prove knowledge. Your checklist proves someone can run your floor on your machines.'],
]

export const CRITERIA_LIBRARY = {
  'Machine operator': {
    B: [
      'Runs the machine solo across all standard products at stated rate and quality',
      'Logs production in the ERP in real time, accuracy verified against QC counts',
      'Holds attendance at the stated standard for 6 months',
      'Passes the plant safety review',
      'Area passes 5S audit 3 months in a row',
    ],
    C: [
      'Does setup and changeover unassisted inside the standard time',
      'First-pass quality above plant standard for 2 quarters in a row',
      'Certified on a second machine center',
      'Has trained one named operator to Tier B, with sign-offs',
    ],
    D: [
      'Masters the hardest product mix the machine runs',
      'Writes or updates one standard work document per year',
      'First responder for troubleshooting, downtime saves logged',
      'Has trained two operators',
      'Holds the outside cert for your equipment, if one exists',
    ],
  },
  'Maintenance technician': {
    B: [
      'Completes PM routes on schedule at the stated completion rate',
      'Documents every work order in the system same day',
      'Passes lockout-tagout audit cold',
      'Holds attendance standard',
    ],
    C: [
      'Diagnoses electrical and mechanical faults on 2 major machine centers without escalation',
      'Mean time to repair on owned equipment at or better than plant standard',
      'Completes one manufacturer service school',
      'Trains an operator crew on basic care of their own equipment',
    ],
    D: [
      'Owns the PM program for a department, including scheduling and parts',
      'Leads one downtime-reduction project per year with measured results',
      'On-call qualified across the whole plant',
      'Has brought one Tier B tech to Tier C',
    ],
  },
  'Forklift and material handling': {
    B: [
      'Current forklift certification',
      'Zero preventable incidents over the window',
      'Staging accuracy at stated standard',
      'Transactions logged in real time',
    ],
    C: [
      'Certified on every powered truck in the building',
      'Runs shipping and receiving solo, including carrier paperwork',
      'Inventory counts in owned area hit the accuracy standard',
      'Has trained one new driver to certification',
    ],
    D: [
      'Load-planning qualified',
      'Runs the cycle-count program for a zone',
      'Incident-free across 3 years',
      'Trains and evaluates all new drivers as the designated evaluator',
    ],
  },
  'Quality inspector': {
    B: [
      'Performs all standard inspections and gauge checks with documented repeatability',
      'Records results in the system in real time',
      'Passes the internal audit on procedure adherence',
    ],
    C: [
      'Certified across all product families',
      'Runs root cause on customer complaints, corrective actions accepted',
      'Calibration program done on schedule',
      'Trains operators to do their own first-piece checks',
    ],
    D: [
      'Trained internal auditor for your quality system',
      'Leads one scrap or complaint reduction project per year with measured results',
      'Qualified to hold and release product on their own signature',
    ],
  },
  'Office and administrative': {
    B: [
      'Processes core transactions (order entry, receiving paperwork, invoicing) at stated volume and accuracy',
      'Cross-trained on one adjacent desk',
    ],
    C: [
      'Closes owned month-end tasks without rework',
      'Cross-trained on two desks, covers vacations solo',
      'Documents one procedure per year into the operations manual',
    ],
    D: [
      'Trains new office staff on two desks',
      'Owns one reporting package leaders actually use',
      'Backs up the office lead through a full cycle',
    ],
  },
  'Service technician': {
    B: [
      'Completes standard installs and repairs solo at stated first-time-fix rate',
      'Paperwork or app notes complete same day, with photos',
      'Zero preventable vehicle incidents',
      'Customer callbacks under the stated threshold',
    ],
    C: [
      'Handles the two most complex service categories without phone support',
      'Writes accurate field quotes',
      'Mentors one apprentice through their first 90 days',
      'On-call qualified',
    ],
    D: [
      'Master-level cert in your trade, where one exists',
      'First-time-fix and callback rates in the top band for a full year',
      'Trains all new hires on the company method',
      'Can run a multi-tech job as site lead',
    ],
  },
  'Dispatcher': {
    B: [
      'Schedules a full day board solo',
      'Routes hit the on-time standard',
      'Same-day data entry complete and accurate',
    ],
    C: [
      'Handles escalations and reroutes without supervisor help',
      'Meets the customer-communication standard',
      'Cross-trained on billing or the parts desk',
      'Has documented the dispatch playbook for one region',
    ],
    D: [
      'Builds the master schedule across all crews',
      'Trains new dispatchers',
      'Owns one KPI package',
      'Holds the on-time standard through two peak seasons',
    ],
  },
}

export const LEVELS = [
  {
    key: 'minutes', zone: 'Minutes', role: 'Operator',
    owns: 'Setup, safety, and quality. Right now, at this station.',
    horizon: 'Right now, this run, this station',
    prompts: [
      'Did I take full ownership of my station today?',
      'Did I catch and fix issues early, or wait for someone else?',
      'Am I logging accurate data into the ERP, consistently, in real time?',
      'Have I kept my workspace clean and safe?',
      'What can I do tomorrow to make my job run smoother?',
    ],
  },
  {
    key: 'hours', zone: 'Hours', role: 'Lead',
    owns: 'Keep the rhythm, clear roadblocks, coach operators.',
    horizon: 'This hour, the rest of this shift',
    prompts: [
      'Did I lead my crew with clarity and confidence?',
      'Were issues fixed fast and communicated well, up, down, and sideways?',
      'How did I coach or support someone today?',
      'Did I split my time well between tracking, helping, and planning?',
      'What pattern did I notice today that I need to deal with tomorrow?',
    ],
  },
  {
    key: 'days', zone: 'Days', role: 'Supervisor',
    owns: 'Staffing, other departments, resources. The whole arc of today.',
    horizon: 'Today and tomorrow',
    prompts: [
      'Did my team start the day clear on priorities?',
      'What held back performance today, and how do I remove it?',
      'Am I coaching my leads, or just directing them?',
      'How well did I work with other departments today?',
      'What do I need to plan or adjust for tomorrow?',
    ],
  },
  {
    key: 'weeks', zone: 'Weeks', role: 'Plant manager',
    owns: 'Plan ahead, line up departments, drive improvement.',
    horizon: 'This week through next month',
    prompts: [
      'Did I let supervisors and leads own their time zones?',
      'Are we improving or flat, and do I actually know why?',
      'What gaps in people, process, or resources need attention?',
      'Did I spend enough time planning versus reacting?',
      'Is my presence visible and steady across the floor?',
    ],
  },
  {
    key: 'months', zone: 'Months', role: 'General manager',
    owns: 'Strategy, finances, and where the business is headed.',
    horizon: 'Next quarter and beyond',
    prompts: [
      'Am I leading the business, or getting dragged into the weeds?',
      'Are my decisions building long-term health or buying short-term relief?',
      'Have I lined up sales, operations, and finance?',
      'What leadership habits do I need to reinforce at every level?',
      'What message do I need to send, or repeat, this month?',
    ],
  },
]

// "Whose problem is it?" sorter: how far out does this problem reach?
export const SORTER = [
  { q: 'It needs fixing in the next few minutes, at one station.', level: 'minutes' },
  { q: 'It will hurt this shift if nobody handles it in the next hour or two.', level: 'hours' },
  { q: 'It affects today or tomorrow: staffing, another department, materials.', level: 'days' },
  { q: 'It keeps coming back week after week, or needs departments to line up.', level: 'weeks' },
  { q: 'It is about money, strategy, customers, or where we will be next quarter.', level: 'months' },
]
