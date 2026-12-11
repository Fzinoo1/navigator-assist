// Invented demo data and the plain keyword rules that suggest a label.
// Nothing here is real patient data.

export type Label = "admin" | "clinical" | "redflag" | "manual";

export const LABEL_NAMES: Record<Label, string> = {
  admin: "Admin",
  clinical: "Clinical",
  redflag: "Red flag: to duty GP",
  manual: "Needs manual sort",
};

export const PRACTICE_NAME = "Ashcombe Lane Surgery";
export const RED_FLAG_BADGE = "Red flag: to duty GP";

export const RED_FLAG_PHRASES = [
  "chest pain",
  "can't breathe",
  "cannot breathe",
  "suicidal",
  "suicide",
  "overdose",
  "coughing up blood",
  "collapsed",
];

export type TemplateKey =
  | "prescription"
  | "fitnote"
  | "appointment"
  | "letter"
  | "details"
  | "booking"
  | "results"
  | "general";

const ADMIN_RULES: { template: TemplateKey; phrases: string[] }[] = [
  { template: "prescription", phrases: ["repeat prescription"] },
  { template: "fitnote", phrases: ["fit note", "sick note"] },
  {
    template: "appointment",
    phrases: ["change my appointment", "cancel my appointment", "rearrange my appointment"],
  },
  { template: "letter", phrases: ["letter"] },
  { template: "details", phrases: ["address", "update my records"] },
  { template: "booking", phrases: ["book", "flu jab"] },
  { template: "results", phrases: ["test results"] },
];

const CLINICAL_PHRASES = [
  "pain",
  "painful",
  "rash",
  "temperature",
  "fever",
  "sore throat",
  "earache",
  "swollen",
  "dizzy",
  "headaches",
  "headache",
  "cough",
  "feeling low",
  "not sleeping",
  "bleeding",
  "lump",
];

export const TEMPLATE_NAMES: Record<TemplateKey, string> = {
  prescription: "Repeat prescription",
  fitnote: "Fit note request",
  appointment: "Appointment change",
  letter: "Letter request",
  details: "Update contact details",
  booking: "Booking request",
  results: "Test results",
  general: "General admin reply",
};

const TEMPLATE_BODIES: Record<TemplateKey, string> = {
  prescription:
    "We have passed your repeat prescription request to our prescriptions team. Please allow 2 working days before collecting from your nominated pharmacy.",
  fitnote:
    "We have passed your fit note request to the team. If nothing further is needed, your fit note will be sent to you by text within 3 working days.",
  appointment:
    "We have received your request to change your appointment. A member of the reception team will contact you with the next available times.",
  letter:
    "We have received your request for a letter. Letters are usually ready within 5 working days and we will text you when it can be collected.",
  details:
    "Thank you for letting us know. We will update your contact details on your record and text you once this is done.",
  booking:
    "We have received your booking request. A member of the reception team will contact you to arrange a suitable time.",
  results:
    "We have received your request about your test results. A member of the team will contact you once the results have been reviewed.",
  general:
    "We have received your request and passed it to our admin team, who will be in touch within 2 working days.",
};

export type Suggestion = {
  label: Label;
  reason: string;
  redFlagPhrase: string | null;
  template: TemplateKey | null;
};

function normalise(text: string) {
  return text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
}

function findPhrases(text: string, phrases: string[]) {
  const t = normalise(text);
  return phrases.filter((p) => {
    const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`).test(t);
  });
}

/** Suggests a label from the request wording. The navigator always decides. */
export function classify(text: string): Suggestion {
  const redFlag = findPhrases(text, RED_FLAG_PHRASES)[0];
  if (redFlag) {
    return {
      label: "redflag",
      reason: `Contains the red-flag phrase "${redFlag}".`,
      redFlagPhrase: redFlag,
      template: null,
    };
  }

  let adminPhrase: string | null = null;
  let template: TemplateKey | null = null;
  for (const rule of ADMIN_RULES) {
    const hit = findPhrases(text, rule.phrases)[0];
    if (hit) {
      adminPhrase = hit;
      template = rule.template;
      break;
    }
  }
  const symptoms = findPhrases(text, CLINICAL_PHRASES);
  const firstSymptom = symptoms[0];

  if (adminPhrase && firstSymptom) {
    return {
      label: "manual",
      reason: `Mixes an admin request ("${adminPhrase}") with symptoms ("${firstSymptom}").`,
      redFlagPhrase: null,
      template: null,
    };
  }
  if (adminPhrase) {
    return {
      label: "admin",
      reason: `Mentions "${adminPhrase}" and describes no symptoms.`,
      redFlagPhrase: null,
      template,
    };
  }
  if (firstSymptom) {
    return {
      label: "clinical",
      reason: `Describes symptoms: ${symptoms
        .slice(0, 2)
        .map((s) => `"${s}"`)
        .join(", ")}.`,
      redFlagPhrase: null,
      template: null,
    };
  }
  return {
    label: "manual",
    reason: "No clear admin or clinical wording found.",
    redFlagPhrase: null,
    template: null,
  };
}

export type NavRequest = {
  id: string;
  time: string;
  initials: string;
  text: string;
  firstLine: string;
  suggestion: Suggestion;
};

const RAW: { time: string; initials: string; text: string }[] = [
  {
    time: "13:12",
    initials: "J.M.",
    text: "I've had chest pain since last night and it's spreading into my left arm.\nIt gets worse when I walk upstairs. I'm 58 and take tablets for blood pressure. I wasn't sure whether I should ring someone or wait for an appointment.",
  },
  {
    time: "13:19",
    initials: "P.A.",
    text: "Please can I have a repeat prescription for my ramipril 5mg?\nI have about four days left. My usual pharmacy is the one on the High Street. Thank you.",
  },
  {
    time: "13:27",
    initials: "S.O.",
    text: "I need a fit note extension as my current one runs out on Friday.\nMy employer has asked for the new one by Monday. Nothing has changed since I last spoke to the doctor.",
  },
  {
    time: "13:36",
    initials: "D.K.",
    text: "My 3 year old has had a rash on her tummy and a temperature for two days.\nShe is drinking but not eating much and is more sleepy than usual. Calpol brings it down for a few hours only.",
  },
  {
    time: "13:48",
    initials: "R.T.",
    text: "I can't breathe properly when I lie down and my ankles are very puffy.\nIt started three days ago and last night I had to sleep sitting up in the chair. I am 74 and live on my own.",
  },
  {
    time: "13:55",
    initials: "L.B.",
    text: "I'd like to change my appointment on Thursday to a later time if possible.\nIt is currently at 9:10 with the nurse and I can't get there before 11 because of the school run.",
  },
  {
    time: "14:03",
    initials: "H.N.",
    text: "Could you send me a letter confirming I'm registered at the practice?\nMy new landlord needs it as proof for the tenancy. It can be emailed or I can collect it.",
  },
  {
    time: "14:14",
    initials: "A.F.",
    text: "I've had a sore throat and earache for five days and it's not getting better.\nSwallowing is uncomfortable and I've been taking paracetamol. I work in a nursery so I'm around children all day.",
  },
  {
    time: "14:26",
    initials: "M.C.",
    text: "I feel suicidal and I don't know who else to tell.\nThings have been getting worse since I lost my job. I haven't told my family. I didn't want to phone.",
  },
  {
    time: "14:33",
    initials: "E.W.",
    text: "I've changed my address and mobile number and need them updated.\nI moved last week but I'm still in the practice area. Please let me know if you need proof.",
  },
  {
    time: "14:47",
    initials: "T.G.",
    text: "Following up on my message from last week, I'm still waiting to hear back.\nNobody has been in touch and I don't know what is happening. Please can someone contact me.",
  },
  {
    time: "14:58",
    initials: "B.S.",
    text: "My knee has been swollen and painful since I fell on Saturday.\nI can put weight on it but it gives way on the stairs. Ice and rest haven't made much difference.",
  },
  {
    time: "15:09",
    initials: "N.P.",
    text: "I need my blood test results and I've also been getting dizzy spells.\nThe bloods were taken two weeks ago. The dizzy spells started a few days after and happen mostly when I stand up.",
  },
  {
    time: "15:24",
    initials: "C.D.",
    text: "Can I book my flu jab and my husband's at the same time?\nWe are both over 65 and can do any weekday morning.",
  },
  {
    time: "15:41",
    initials: "O.R.",
    text: "I've been feeling low and not sleeping for a few weeks now.\nThe tablets I was started on in the autumn don't seem to be helping any more. I'd like to talk to someone about what to do next.",
  },
];

export const REQUESTS: NavRequest[] = RAW.map((r, i) => ({
  id: String(i + 1),
  time: r.time,
  initials: r.initials,
  text: r.text,
  firstLine: r.text.split("\n")[0] ?? r.text,
  suggestion: classify(r.text),
}));

/** Queue order: red-flag matches pinned first, then oldest first. */
export const QUEUE: NavRequest[] = [...REQUESTS].sort((a, b) => {
  const af = a.suggestion.redFlagPhrase ? 0 : 1;
  const bf = b.suggestion.redFlagPhrase ? 0 : 1;
  return af - bf || a.time.localeCompare(b.time);
});

export function getRequest(id: string) {
  return REQUESTS.find((r) => r.id === id);
}

export function templateFor(request: NavRequest): TemplateKey {
  return request.suggestion.template ?? "general";
}

export function draftReply(request: NavRequest) {
  return `Dear patient,\n\nThank you for contacting ${PRACTICE_NAME}.\n\n${TEMPLATE_BODIES[templateFor(request)]}\n\nIf anything changes or you feel unwell, please contact the practice or call NHS 111.\n\nKind regards,\nCare Navigation Team\n${PRACTICE_NAME}`;
}

export const CHANGE_REASONS = [
  "Patient describes symptoms",
  "Admin task only, no symptoms",
  "More than one issue in the request",
  "Wording is unclear and needs a closer read",
  "Suggestion matched the wrong phrase",
];

export const SEND_OUTCOME: Record<Exclude<Label, "manual">, string> = {
  admin: "Reply sent to the patient.",
  clinical: "Passed to the clinical triage list.",
  redflag: "Passed to the duty GP.",
};
