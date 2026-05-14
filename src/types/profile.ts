export interface Profile {
  name: string;
  phone: string;
  email: string;
  linkedin: string;
  currentOrganization: string;
  totalExperience: string;
  /** Generic "relevant experience" fallback. Backend is primary, so defaults to backend years. */
  relevantExperience: string;
  frontendExperience: string;
  backendExperience: string;
  currentCTC: string;
  /** Same as currentCTC unless they ask for a fixed-only split. */
  fixedVariablePay: string;
  expectedCTC: string;
  /** Answer to "if you have an in-hand offer, mention the CTC". */
  inhandOfferCTC: string;
  noticePeriod: string;
  currentLocation: string;
  highestDegree: string;
  /** Comma-separated short list of top skills (backend-first). */
  topSkills: string;
  /** Ordered priority list. Filler picks the first option that the form offers. */
  preferredLocations: string[];
  /** Ordered priority for role-to-apply questions. */
  preferredRole: string[];
  comfortableDelhi: "Yes" | "No";
  /** Default answer for any "are you comfortable / willing / ok to relocate" question. */
  comfortableGeneric: "Yes" | "No";
  holdingOffers: "Yes" | "No";
}
