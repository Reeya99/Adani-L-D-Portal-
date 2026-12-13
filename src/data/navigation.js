export const NAV_SECTIONS = [
  {
    id: 'overview',
    label: 'Overview',
    basePath: '/overview',
    defaultPath: '/overview/cockpit',
    items: [
      { id: 'cockpit', label: 'Executive Cockpit', path: '/overview/cockpit', moduleNo: 1 },
      { id: 'capability', label: 'Capability', path: '/overview/capability', moduleNo: 2 },
      { id: 'training-hours', label: 'Training Hours', path: '/overview/training-hours', moduleNo: 3 },
      { id: 'interventions', label: 'Interventions', path: '/overview/interventions', moduleNo: 4 },
      { id: 'effectiveness', label: 'Effectiveness', path: '/overview/effectiveness', moduleNo: 5 },
    ],
  },
  {
    id: 'training',
    label: 'Training',
    basePath: '/training',
    defaultPath: '/training/master',
    items: [
      { id: 'master', label: 'Training Master', path: '/training/master', moduleNo: 10 },
      { id: 'learning-needs', label: 'Learning Needs', path: '/training/learning-needs', moduleNo: 9 },
      { id: 'nominations', label: 'Nominations', path: '/training/nominations', moduleNo: 12 },
      { id: 'readiness', label: 'Readiness', path: '/training/readiness', moduleNo: 14 },
      { id: 'calendar', label: 'Calendar', path: '/training/calendar', moduleNo: 11 },
      { id: 'attendance', label: 'Attendance', path: '/training/attendance', moduleNo: 13 },
    ],
  },
  {
    id: 'people',
    label: 'People',
    basePath: '/people',
    defaultPath: '/people/competency',
    items: [
      { id: 'competency', label: 'Competency Engine', path: '/people/competency', moduleNo: 6 },
      { id: 'passport', label: 'Employee Passport', path: '/people/passport', moduleNo: 7 },
      { id: 'manager', label: 'Manager Dashboard', path: '/people/manager', moduleNo: 8 },
      { id: 'compliance', label: 'Compliance', path: '/people/compliance', moduleNo: 16 },
    ],
  },
  {
    id: 'budget',
    label: 'Budget',
    basePath: '/budget',
    defaultPath: '/budget/aop',
    items: [
      { id: 'aop', label: 'Budget & AOP', path: '/budget/aop', moduleNo: 15 },
      { id: 'alerts', label: 'Alerts & Notifications', path: '/budget/alerts', moduleNo: 17 },
    ],
  },
];
