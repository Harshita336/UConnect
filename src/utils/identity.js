import { getCurrentSemester } from './semester';

const EMAIL_REGEX = /^[a-zA-Z]+[0-9]{4}\.becse[0-9]{2}@chitkara\.edu\.in$/;

const BRANCH_MAP = {
  becse: "Computer Science & Engineering",
};

const getOrdinal = (value) => {
  if (value === 1) return "1st";
  if (value === 2) return "2nd";
  if (value === 3) return "3rd";
  return `${value}th`;
};

const formatName = (rawName) => {
  if (!rawName) return "";
  const lower = rawName.toLowerCase();
  return `${lower.charAt(0).toUpperCase()}${lower.slice(1)}`;
};

export const isValidChitkaraEmail = (email) => EMAIL_REGEX.test(email || "");

export const parseChitkaraEmail = (email) => {
  if (!isValidChitkaraEmail(email)) {
    return null;
  }

  const [localPart] = email.split("@");
  const [idPart, programPart] = localPart.split(".");
  const nameMatch = idPart.match(/^[a-zA-Z]+/);
  const name = formatName(nameMatch ? nameMatch[0] : "");
  const numericId = idPart.replace(/\D/g, "");
  const branchCode = programPart?.slice(0, 5) || "";
  const yearSuffix = programPart?.slice(-2) || "";
  const startYear = Number(`20${yearSuffix}`);
  const endYear = startYear + 4;
  const currentSemester = getCurrentSemester(startYear);
  const yearIndex = Math.min(4, Math.max(1, Math.ceil(currentSemester / 2)));
  const branch = BRANCH_MAP[branchCode] || "Computer Science & Engineering";

  return {
    name,
    id: numericId,
    branch,
    startYear,
    endYear,
    batch: `${startYear}-${endYear}`,
    yearLabel: `${getOrdinal(yearIndex)} Year (${startYear}-${endYear})`,
    currentSemester,
  };
};

export const getIdentityFromEmail = (email) => {
  const parsed = parseChitkaraEmail(email);
  if (!parsed) {
    return {
      name: "User",
      id: "",
      branch: "Computer Science & Engineering",
      startYear: null,
      endYear: null,
      batch: "",
      yearLabel: "",
      currentSemester: 1,
    };
  }

  return parsed;
};
