/**
 * Permission-slip terms (WEB-53, design 06). The trip API has no terms fields yet (DSH-87 sets them in the
 * trip editor), so the text from the approved design lives here as a seam. Replace with the API's text and
 * version as soon as GET /trips/:slug returns them.
 */
export interface SlipTerms {
  key: "agency" | "school";
  title: string;
  heading: string;
  clauses: string[];
  agreement: string;
}

export function agencyTerms(): SlipTerms {
  return {
    key: "agency",
    title: "TripIt terms and conditions",
    heading: "TripIt",
    clauses: [
      "TripIt organises the trip as listed on the trip page. Times may move by up to an hour for road or weather reasons.",
      "The student follows the trip manager and supervisors at all times and stays with the group. Leaving the camp alone is not allowed.",
      "Serious misconduct can mean the student is sent home at the family's cost, with no refund.",
    ],
    agreement: "I have read and agree to TripIt's terms, and sign electronically by typing my full name below.",
  };
}

export function schoolTerms(schoolName: string): SlipTerms {
  return {
    key: "school",
    title: `${schoolName} terms`,
    heading: schoolName,
    clauses: [
      "The school allows the student to join this TripIt trip on the dates shown.",
      "School rules on behaviour and phones apply for the whole trip.",
      "School supervisors travel with the group and can contact the family directly.",
      "The school may share the class list and emergency contacts with TripIt for this trip only.",
    ],
    agreement: "I have read and agree to the school's terms, and sign electronically by typing my full name below.",
  };
}
