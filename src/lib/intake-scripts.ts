// Pre-written conversations that the autoplay walkthrough plays back.
// Scripted on purpose: the autoplay is free, instant and identical for every visitor.
// "Try it yourself" switches the widget to the live AI.

import type { IntakeResult } from "./intake-schemas";

export type ScriptTurn = {
  /** What the visitor types. */
  user: string;
  /** Fields the bot records from that message. */
  fields: Record<string, string>;
  /** The bot's reply. */
  bot: string;
};

export type IntakeScript = {
  turns: ScriptTurn[];
  result: IntakeResult;
};

export const SCRIPTS: Record<string, IntakeScript> = {
  law: {
    turns: [
      {
        user: "Hi, I'm Marcus Webb",
        fields: { fullName: "Marcus Webb" },
        bot: "Nice to meet you, Marcus. What brings you to Halden & Pierce today?",
      },
      {
        user: "I was rear-ended at a red light a few weeks ago and my neck still hurts. The other driver's insurance keeps calling me.",
        fields: {
          caseType: "Auto Accident",
          description: "Rear-ended while stopped at a red light; ongoing neck pain. Other driver's insurer is calling him.",
        },
        bot: "I'm so sorry, Marcus. That's a lot to deal with, especially with the insurer calling. What date did the accident happen?",
      },
      {
        user: "November 18th",
        fields: { incidentDate: "November 18, 2026" },
        bot: "Thank you. Have you seen a doctor, and have you given a statement to the other driver's insurance company?",
      },
      {
        user: "I went to urgent care that night and I'm in physical therapy now. I haven't talked to them yet.",
        fields: {
          description:
            "Rear-ended while stopped at a red light on Nov 18; neck injury treated at urgent care, now in physical therapy. Other driver's insurer is seeking a statement (none given).",
          urgency: "High",
        },
        bot: "Good call holding off on a statement until you've talked with one of our attorneys. Do you know the other driver's name or their insurance company? We use it for a quick conflict check.",
      },
      {
        user: "Dana Kessler, insured with Northgate I think. No other lawyer so far.",
        fields: { opposingParty: "Dana Kessler (Northgate Insurance)", priorAttorney: "None" },
        bot: "Got it, thanks. What's the best phone number and email for our team to reach you?",
      },
      {
        user: "(617) 555-0142, marcus.webb@example.com",
        fields: { phone: "(617) 555-0142", email: "marcus.webb@example.com" },
        bot: "Would you prefer a call, a text, or an email?",
      },
      {
        user: "A call, after 5pm if possible. A coworker recommended you guys.",
        fields: { preferredContact: "Phone, after 5pm", referralSource: "Coworker referral" },
        bot: "Thank you, Marcus. I've sent everything to our personal injury team, and an attorney will call you tomorrow after 5pm for your free case review. Until then, please don't give a recorded statement to the insurer.",
      },
    ],
    result: {
      summary:
        "Marcus was rear-ended at a red light on Nov 18 and is in physical therapy for a neck injury. Liability looks clear, and the at-fault driver's insurer is pressing him for a statement.",
      leadScore: 88,
      priority: "High",
      nextStep: "Attorney callback tomorrow after 5pm. Send retainer packet and medical-records authorization.",
      flags: [
        "Clear liability (rear-end)",
        "Active PT treatment",
        "Insurer seeking statement",
        "Conflict check: Dana Kessler / Northgate",
      ],
    },
  },

  medical: {
    turns: [
      {
        user: "Priya Nair",
        fields: { fullName: "Priya Nair" },
        bot: "Thanks, Priya. Everything you share here stays confidential. What's your date of birth?",
      },
      {
        user: "March 3, 1988",
        fields: { dateOfBirth: "March 3, 1988" },
        bot: "What would you like to be seen for?",
      },
      {
        user: "I've had headaches most afternoons for about three weeks, and I'm not sleeping well",
        fields: {
          reasonForVisit: "Afternoon headaches and poor sleep",
          symptomDuration: "About 3 weeks",
        },
        bot: "I'm sorry you've been dealing with that. Our providers will go through it with you at the visit. Are you taking any medications right now, including over-the-counter ones?",
      },
      {
        user: "Just ibuprofen a few times a week, and a daily multivitamin",
        fields: { currentMedications: "Ibuprofen (a few times a week), daily multivitamin" },
        bot: "Thanks. Any allergies to medications?",
      },
      {
        user: "Penicillin gives me hives",
        fields: { allergies: "Penicillin (hives)" },
        bot: "Noted. Which insurance do you have? Your member ID helps too, if your card is handy.",
      },
      {
        user: "Blue Harbor Health, member ID BHH-448210",
        fields: { insuranceProvider: "Blue Harbor Health", memberId: "BHH-448210" },
        bot: "Perfect. What's the best phone number and email for appointment reminders?",
      },
      {
        user: "(512) 555-0187 and priya.nair@example.com",
        fields: { phone: "(512) 555-0187", email: "priya.nair@example.com" },
        bot: "And when works best for you to come in?",
      },
      {
        user: "Weekday mornings, ideally this week",
        fields: { preferredAppointment: "Weekday morning, this week" },
        bot: "You're all set, Priya! Our front desk will text you to confirm a weekday-morning visit this week. Please bring your insurance card and a photo ID.",
      },
    ],
    result: {
      summary:
        "New patient, 38, with three weeks of afternoon headaches and poor sleep. Takes OTC ibuprofen several times a week. Penicillin allergy. Insured with Blue Harbor Health.",
      leadScore: 82,
      priority: "Medium",
      nextStep: "Book a new-patient visit on a weekday morning this week. Verify Blue Harbor Health eligibility beforehand.",
      flags: ["Penicillin allergy (hives)", "Frequent NSAID use", "Wants a visit this week", "Insurance verification needed"],
    },
  },

  "real-estate": {
    turns: [
      {
        user: "Buying! My partner and I want our first house",
        fields: { transactionType: "Buying" },
        bot: "Congrats, that's so exciting! Which neighborhoods or towns are you looking in?",
      },
      {
        user: "Cedar Hills or Maple Grove. Good schools matter a lot to us",
        fields: { location: "Cedar Hills, Maple Grove", notes: "First-time buyers; strong school district is a priority" },
        bot: "Both great picks for schools. What kind of home, and how many bedrooms?",
      },
      {
        user: "Single family, at least 3 bedrooms. A yard would be nice",
        fields: {
          propertyType: "Single-family",
          bedrooms: "3+",
          notes: "First-time buyers; strong school district is a priority; would like a yard",
        },
        bot: "Love it. What price range feels comfortable?",
      },
      {
        user: "Up to around $550k",
        fields: { budget: "Up to $550K" },
        bot: "Have you been pre-approved for a mortgage yet?",
      },
      {
        user: "Yes, we got pre-approved for $575k last week",
        fields: { financing: "Pre-approved ($575K)" },
        bot: "Perfect, that puts you in a strong spot. When are you hoping to move?",
      },
      {
        user: "Our lease ends in March, so the next 2-3 months",
        fields: { timeline: "1–3 months" },
        bot: "Got it. What's your name, and the best phone and email to reach you?",
      },
      {
        user: "Sam Ortiz, (303) 555-0119, sam.ortiz@example.com",
        fields: { fullName: "Sam Ortiz", phone: "(303) 555-0119", email: "sam.ortiz@example.com" },
        bot: "Thanks, Sam! I've passed this to an agent who specializes in Cedar Hills and Maple Grove. Expect a call today with homes that fit, plus this weekend's open houses.",
      },
    ],
    result: {
      summary:
        "First-time buyers pre-approved for $575K, looking for a 3+ bed single-family home under $550K in Cedar Hills or Maple Grove. Their lease ends in March, so they have a firm move window.",
      leadScore: 92,
      priority: "High",
      nextStep: "Agent call today. Set up a saved search and offer weekend showing slots.",
      flags: ["Pre-approved $575K", "Lease ends March", "First-time buyers", "Schools are a priority"],
    },
  },

  cpa: {
    turns: [
      {
        user: "Both really. I started an LLC this year doing freelance design",
        fields: { clientType: "Individual & Business" },
        bot: "Congrats on the new business! What can we help with: tax prep, planning, bookkeeping, something else?",
      },
      {
        user: "Taxes for sure, and probably bookkeeping. I've been winging it in a spreadsheet",
        fields: {
          servicesNeeded: "Tax preparation, Tax planning, Bookkeeping",
          taxSituation: "First-year single-member LLC (freelance design); books tracked in a spreadsheet.",
        },
        bot: "Very common in year one. Roughly how much revenue do you expect this year?",
      },
      {
        user: "About $140k",
        fields: { annualRevenue: "$100K–$500K" },
        bot: "Nice first year! Have you been making quarterly estimated tax payments?",
      },
      {
        user: "No... is that bad?",
        fields: {
          taxSituation:
            "First-year single-member LLC (freelance design), ~$140K revenue. Books tracked in a spreadsheet. No quarterly estimated payments made yet.",
        },
        bot: "It's fixable, and it's exactly what our team helps with. A CPA will go over your options. What's the business name?",
      },
      {
        user: "Rowan Studio LLC",
        fields: { businessName: "Rowan Studio LLC" },
        bot: "And your name, plus the best phone and email?",
      },
      {
        user: "Rowan Hale, (415) 555-0163, rowan@example.com",
        fields: { fullName: "Rowan Hale", phone: "(415) 555-0163", email: "rowan@example.com" },
        bot: "When would you like to get started?",
      },
      {
        user: "As soon as possible, before year end",
        fields: { timeline: "Immediately" },
        bot: "Perfect, Rowan. A CPA will reach out within one business day to set up a year-end planning call. I'll also email you a secure link to upload that spreadsheet.",
      },
    ],
    result: {
      summary:
        "First-year design LLC with ~$140K revenue, no estimated tax payments yet and books kept in a spreadsheet. Wants tax prep, planning and bookkeeping before year end.",
      leadScore: 86,
      priority: "High",
      nextStep: "CPA call within 1 business day: year-end planning, estimated-tax catch-up, bookkeeping onboarding.",
      flags: ["No estimated payments yet", "S-Corp election candidate", "Year-end deadline", "Bookkeeping cleanup"],
    },
  },
};
