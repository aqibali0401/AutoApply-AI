import type { Profile } from "../types/profile";
import { normalize } from "./normalize";

/**
 * Each profile field maps to a list of keyword phrases (already normalized).
 * Matching is done by checking if the normalized label CONTAINS any keyword.
 * Order matters: more specific keys should be listed first in `MATCH_ORDER`.
 */
const KEYWORDS: Record<keyof Profile, string[]> = {
  email: ["email", "e mail", "mail id"],
  phone: ["mobile", "phone", "contact number", "contact details", "whatsapp", "10 digit"],
  linkedin: ["linkedin", "linked in", "linkdin"],
  currentOrganization: [
    "current organisation",
    "current organization",
    "current company",
    "present company",
    "present employer",
    "employer"
  ],
  totalExperience: ["total experience", "total exp", "overall experience", "years of experience"],
  frontendExperience: [
    "reactjs",
    "react js",
    "react.js",
    "experience in react",
    "ui developer",
    "ui development",
    "frontend",
    "front end",
    "front-end",
    "angular",
    "vue"
  ],
  backendExperience: [
    "nodejs",
    "node js",
    "node.js",
    "experience in node",
    "backend developer",
    "backend development",
    "back end",
    "back-end",
    "backend"
  ],
  relevantExperience: ["relevant experience", "relevant exp", "relevant industry experience"],
  currentCTC: ["current ctc", "current salary", "present ctc", "drawn ctc", "last drawn", "current last drawn"],
  fixedVariablePay: ["fixed and variable", "fixed variable", "fixed & variable", "variable pay", "fixed pay"],
  expectedCTC: ["expected ctc", "expected salary"],
  inhandOfferCTC: ["offered ctc", "inhand offer", "in hand offer", "in-hand offer", "mention the offered"],
  noticePeriod: ["notice period", "notice"],
  currentLocation: ["current location", "present location", "location", "city"],
  highestDegree: [
    "highest degree",
    "highest qualification",
    "qualification",
    "education",
    "degree"
  ],
  topSkills: [
    "top skills",
    "tech skills",
    "technical skills",
    "key skills",
    "core skills",
    "primary skills",
    "most proficient",
    "proficient in",
    "skills separated by",
    "skills you"
  ],
  preferredLocations: [
    "preferred working location",
    "preferred location",
    "preferred job location",
    "preferred city",
    "work location preference",
    "location preference"
  ],
  preferredRole: [
    "role you wish to apply",
    "role you would like to apply",
    "wish to apply",
    "role to apply",
    "position you are applying",
    "applying for",
    "which role",
    "choose the role",
    "choose your role",
    "select the role",
    "select your role"
  ],
  comfortableDelhi: ["comfortable with delhi", "delhi location", "relocate to delhi", "delhi"],
  // Catches any other "are you comfortable / willing / ok to relocate" question.
  comfortableGeneric: [
    "are you comfortable",
    "are comfortable",
    "would you be comfortable",
    "comfortable learning",
    "comfortable working",
    "comfortable relocating",
    "comfortable to relocate",
    "are you open to",
    "open to working",
    "open to work",
    "open to learning",
    "willing to relocate",
    "ok to relocate",
    "open to relocate",
    "relocating to",
    "contractual",
    "willing to",
    "comfortable"
  ],
  holdingOffers: ["holding any offer", "any offer", "other offers", "offer in hand", "holding offer"],
  name: ["full name", "your name", "candidate name", "name"]
};

/** Try more specific keys first so "current ctc" doesn't get caught by "current location". */
const MATCH_ORDER: (keyof Profile)[] = [
  "email",
  "phone",
  "linkedin",
  "currentOrganization",
  "totalExperience",
  // "Are you comfortable / open to ..." must be checked BEFORE tech-experience
  // keywords, otherwise "comfortable learning VueJS" would match frontendExperience.
  "comfortableDelhi",
  "comfortableGeneric",
  // Tech-specific experience before generic "relevant experience"
  "frontendExperience",
  "backendExperience",
  "relevantExperience",
  // Specific CTC variants before generic
  "inhandOfferCTC",
  "fixedVariablePay",
  "expectedCTC",
  "currentCTC",
  "noticePeriod",
  "highestDegree",
  "topSkills",
  "preferredLocations",
  "preferredRole",
  "holdingOffers",
  "currentLocation",
  "name"
];

export function matchField(label: string): keyof Profile | null {
  const n = normalize(label);
  if (!n) return null;
  for (const key of MATCH_ORDER) {
    for (const kw of KEYWORDS[key]) {
      if (n.includes(kw)) return key;
    }
  }
  return null;
}
