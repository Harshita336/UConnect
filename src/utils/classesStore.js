const STORAGE_KEY = 'uconnect-classes';

const DEFAULT_CLASSES = [
  {
    id: 1,
    name: 'Data Structures and Algorithms',
    semester: 'CSE - Semester 3',
    students: 68,
    description: 'Advanced data structures and algorithms',
  },
  {
    id: 2,
    name: 'Database Management Systems',
    semester: 'CSE - Semester 4',
    students: 72,
    description: 'Relational databases and SQL',
  },
];

export const loadClasses = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return DEFAULT_CLASSES;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_CLASSES;
  } catch {
    return DEFAULT_CLASSES;
  }
};

export const saveClasses = (classes) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(classes));
};
