export const getAdmissionYear = (value) => {
  if (value == null) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  const text = String(value);
  const match = text.match(/(19|20)\d{2}/);
  if (!match) return null;
  const year = Number(match[0]);
  return Number.isFinite(year) ? year : null;
};

// Spec:
// yearDiff = currentYear - admissionYear
// if currentMonth >= July (month index >= 6): semester = yearDiff * 2 + 1
// else: semester = yearDiff * 2
// clamp between 1 and 8
export const getCurrentSemester = (admissionYear, now = new Date()) => {
  const numericAdmissionYear = getAdmissionYear(admissionYear);
  if (!Number.isFinite(numericAdmissionYear)) return 1;

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11
  const yearDiff = currentYear - numericAdmissionYear;

  let semester = yearDiff * 2;
  if (currentMonth >= 6) {
    semester = yearDiff * 2 + 1;
  }

  if (semester < 1) semester = 1;
  if (semester > 8) semester = 8;
  return semester;
};

export const getSemesterLabel = (semester) => `Semester ${semester}`;

export const filterBySemester = (items, currentSemester) => {
  const limit = Number(currentSemester) || 1;
  return (items || []).filter((item) => Number(item.semester) <= limit);
};
