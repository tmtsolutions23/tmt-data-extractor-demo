// Configuration for the AI receptionist demo: four fictional businesses, each with a scripted
// call for the autoplay and the facts the live receptionist needs (hours, services, policies).

import { Siren, CalendarClock, Stethoscope, Wrench, Droplets, Flame, PawPrint, Syringe, Car, ShieldCheck, Smile } from "lucide-react";
import type { SiteBrand } from "@/components/demo/BusinessSite";

export type CallEventKind = "calendar" | "sms" | "page" | "note" | "pay";
export type CallEvent = { kind: CallEventKind; text: string };
export type CallLine = { who: "ai" | "caller"; text: string; events?: CallEvent[]; tags?: string[] };
export type Urgency = "Routine" | "Soon" | "Urgent" | "Emergency";
export type CallOutcome = { outcome: string; summary: string; urgency: Urgency; tags: string[]; value?: string };

export type ReceptionVertical = {
  id: string;
  label: string;
  cardTitle: string;
  cardBody: string;
  domain: string;
  brand: SiteBrand;
  agentName: string;
  greeting: string;
  /** The moment the scripted call happens. */
  callTime: string;
  callNote: string;
  caller: { name: string; number: string };
  /** Opening hours for availability: weekday numbers (0 = Sunday) and hours. */
  hours: { days: number[]; open: number; close: number; step: number };
  services: string;
  rules: string[];
  dispatch?: { fee: number; eta: string; tech: string };
  script: { lines: CallLine[]; outcome: CallOutcome };
  owner: { callsToday: number; booked: number; afterHours: number; recent: { time: string; caller: string; outcome: string }[] };
};

export const URGENCIES: Urgency[] = ["Routine", "Soon", "Urgent", "Emergency"];

export const RECEPTION_VERTICALS: Record<string, ReceptionVertical> = {
  dental: {
    id: "dental",
    label: "Dental office",
    cardTitle: "Brightside Family Dental",
    cardBody: "After-hours toothache: triage, an emergency slot booked and new-patient forms texted.",
    domain: "brightsidefamilydental.example",
    brand: {
      business: "Brightside Family Dental",
      short: "Brightside",
      logoMark: "B",
      logoSub: "Family Dental",
      nav: ["Services", "New patients", "Insurance", "Our team"],
      phone: "(914) 555-0140",
      navCta: "Request a visit",
      eyebrow: "Gentle care · All ages",
      headline: "Smiles for the",
      accent: "whole family.",
      subhead: "Cleanings, fillings, clear aligners and same-day emergency care. Call any time: someone always picks up.",
      primaryCta: "Call us 24/7",
      secondaryCta: "New patient special",
      rating: "4.9",
      reviews: "860 reviews",
      address: "15 Elm St · Riverton",
      hours: "Mon–Fri · 8–6",
      badgeLabel: "Phones answered",
      badgeValue: "24/7 · avg. 2 rings",
      photo: "/receptionist/dental.webp",
      serif: false,
      colors: { bg: "#f3f8f8", surface: "#ffffff", ink: "#10292b", muted: "#5a7173", primary: "#0f766e", primaryInk: "#ffffff", accent: "#5eead4", line: "#dcebea" },
      cards: [
        { icon: Smile, title: "Cleanings & exams", body: "Twice-yearly visits that actually feel relaxing.", meta: "In-network" },
        { icon: Siren, title: "Emergency care", body: "Toothache or broken tooth? Same-day slots every morning.", meta: "Same day" },
        { icon: Stethoscope, title: "Implants & crowns", body: "Restorations designed and fitted in-house." },
      ],
    },
    agentName: "Ava",
    greeting: "Thanks for calling Brightside Family Dental, this is Ava, the after-hours assistant. How can I help?",
    callTime: "Tue · 9:47 PM",
    callNote: "Office closed",
    caller: { name: "Jenna Morales", number: "(914) 555-0168" },
    hours: { days: [1, 2, 3, 4, 5], open: 8, close: 17, step: 30 },
    services:
      "Cleaning & exam ($150, 60 min), Emergency exam with X-ray ($185, 30 min; same-day slots held 8:00–9:30 AM), Filling (from $180), Crown consult (free). Dentists: Dr. Patel, Dr. Okafor. In-network with most PPO plans.",
    rules: [
      "Never diagnose. For severe swelling, fever, trouble breathing or swallowing, or uncontrolled bleeding, tell the caller to go to the ER or call 911.",
      "Toothaches and broken teeth get the earliest emergency slot.",
      "New patients get their forms by text after booking.",
    ],
    script: {
      lines: [
        { who: "ai", text: "Thanks for calling Brightside Family Dental, this is Ava, the after-hours assistant. How can I help?" },
        { who: "caller", text: "Hi, I've got a really bad toothache on the lower left. It started yesterday and it's getting worse." },
        { who: "ai", text: "I'm sorry, that sounds painful. Is there any swelling in your face or jaw, and are you a current patient?", tags: ["Toothache", "Pain: worsening"] },
        { who: "caller", text: "No swelling. And no, I'm new, I just moved here." },
        {
          who: "ai",
          text: "Welcome to the area! Dr. Patel keeps emergency slots each morning, and I can get you in tomorrow at 8:30 AM. Does that work?",
          events: [{ kind: "calendar", text: "Checked tomorrow: 8:30 AM emergency slot open" }],
          tags: ["New patient"],
        },
        { who: "caller", text: "Yes please, 8:30 is perfect." },
        { who: "ai", text: "Great. Can I get your full name and the best mobile number?" },
        { who: "caller", text: "Jenna Morales, 914-555-0168." },
        {
          who: "ai",
          text: "Thanks, Jenna. You're booked for an emergency exam tomorrow at 8:30 with Dr. Patel. I'm texting your confirmation and new-patient forms now. If you notice swelling or a fever tonight, please go to urgent care.",
          events: [
            { kind: "calendar", text: "Booked: emergency exam · tomorrow 8:30 AM · Dr. Patel" },
            { kind: "sms", text: "Confirmation + new-patient forms texted to (914) 555-0168" },
            { kind: "note", text: "Front desk flagged: new patient, lower-left toothache" },
          ],
        },
        { who: "caller", text: "Thank you so much!" },
        { who: "ai", text: "You're welcome, Jenna. Feel better, and we'll see you in the morning." },
      ],
      outcome: {
        outcome: "Emergency exam booked · tomorrow 8:30 AM",
        summary: "New patient with a worsening lower-left toothache, no swelling. Booked the first emergency slot with Dr. Patel and texted intake forms.",
        urgency: "Soon",
        tags: ["New patient", "Toothache", "After hours"],
        value: "$185 exam + likely treatment",
      },
    },
    owner: {
      callsToday: 37,
      booked: 14,
      afterHours: 9,
      recent: [
        { time: "6:12 PM", caller: "(914) 555-0102", outcome: "Cleaning booked · Mon 10:00" },
        { time: "7:40 PM", caller: "(914) 555-0187", outcome: "Insurance question answered" },
        { time: "8:55 PM", caller: "(914) 555-0131", outcome: "Message for Dr. Okafor" },
      ],
    },
  },

  plumbing: {
    id: "plumbing",
    label: "Plumbing & HVAC",
    cardTitle: "Keystone Plumbing & Air",
    cardBody: "Burst pipe at 11 PM: shut-off guidance, fee approval and the on-call tech dispatched.",
    domain: "keystoneplumbingair.example",
    brand: {
      business: "Keystone Plumbing & Air",
      short: "Keystone",
      logoMark: "K",
      logoSub: "Plumbing & Air",
      nav: ["Plumbing", "Heating & AC", "Water heaters", "Reviews"],
      phone: "(914) 555-0190",
      navCta: "Book service",
      eyebrow: "Licensed · Insured · 24/7",
      headline: "Leaks, clogs, no heat?",
      accent: "We pick up. Always.",
      subhead: "Upfront pricing, techs in clean boots, and a real answer at 2 AM. Emergency service across Westchester, every day of the year.",
      primaryCta: "Call 24/7",
      secondaryCta: "See pricing",
      rating: "4.8",
      reviews: "1,140 reviews",
      address: "Serving Westchester",
      hours: "Emergency · 24/7",
      badgeLabel: "On call now",
      badgeValue: "Avg. arrival 52 min",
      photo: "/receptionist/plumbing.webp",
      serif: false,
      colors: { bg: "#f5f7fa", surface: "#ffffff", ink: "#0f172a", muted: "#5b6577", primary: "#1d4ed8", primaryInk: "#ffffff", accent: "#f97316", line: "#e2e8f0" },
      cards: [
        { icon: Droplets, title: "Emergency plumbing", body: "Burst pipes, backups and leaks, fixed fast.", meta: "24/7" },
        { icon: Flame, title: "Heating & AC", body: "Furnace, boiler and AC repair with same-day service.", meta: "Same day" },
        { icon: Wrench, title: "Water heaters", body: "Tank and tankless installs, most done in a day.", meta: "From $1,450" },
      ],
    },
    agentName: "Max",
    greeting: "Keystone Plumbing and Air, this is Max. Are you calling about an emergency?",
    callTime: "Sat · 11:12 PM",
    callNote: "After hours",
    caller: { name: "Dan Whitaker", number: "(914) 555-0123" },
    hours: { days: [1, 2, 3, 4, 5, 6], open: 8, close: 17, step: 60 },
    services:
      "Emergency after-hours dispatch ($149 dispatch fee, credited to the repair; on-call tech ETA 45–60 min), drain clearing (from $189), leak repair (from $225), water heater repair (from $195), furnace/AC diagnostic ($99). Regular appointments Mon–Sat 8–5.",
    rules: [
      "For active leaks or flooding, first walk the caller through shutting off the fixture valve or the main water valve.",
      "For a gas smell, tell them to leave the house and call 911 and the gas company first.",
      "Get approval for the dispatch fee before dispatching.",
    ],
    dispatch: { fee: 149, eta: "45 minutes", tech: "Luis" },
    script: {
      lines: [
        { who: "ai", text: "Keystone Plumbing and Air, this is Max. Are you calling about an emergency?" },
        { who: "caller", text: "Yes! A pipe burst under my kitchen sink and there's water everywhere." },
        {
          who: "ai",
          text: "Okay, let's stop the water first. Turn the valve under the sink clockwise. If it won't stop, shut the main valve where the water line comes into the house. Can you try that now?",
          tags: ["Burst pipe", "Active leak"],
        },
        { who: "caller", text: "Okay... got it, I turned off the main. The water stopped." },
        { who: "ai", text: "Nice work. I can send our on-call tech tonight. What's the address?" },
        { who: "caller", text: "42 Orchard Lane, in Riverton." },
        {
          who: "ai",
          text: "Luis can be there in about 45 minutes. After-hours visits have a $149 dispatch fee that goes toward the repair. Should I send him?",
          events: [{ kind: "calendar", text: "On-call tech Luis available · ETA 45 min" }],
        },
        { who: "caller", text: "Yes, please send him. I'm Dan Whitaker, 914-555-0123." },
        {
          who: "ai",
          text: "He's on his way, Dan. You'll get a text with his photo and live ETA. Keep the main off and move anything valuable away from the water.",
          events: [
            { kind: "pay", text: "Dispatch fee approved: $149 (credited to repair)" },
            { kind: "page", text: "Luis paged · 42 Orchard Lane, Riverton · ETA 45 min" },
            { kind: "sms", text: "Tech photo + live ETA texted to (914) 555-0123" },
          ],
        },
        { who: "caller", text: "Thank you, seriously." },
        { who: "ai", text: "Anytime. Luis will call when he's ten minutes out." },
      ],
      outcome: {
        outcome: "Emergency tech dispatched · ETA 45 min",
        summary: "Burst pipe under kitchen sink at 42 Orchard Lane. Caller shut off the main. Dispatch fee approved; Luis en route.",
        urgency: "Emergency",
        tags: ["Burst pipe", "After hours", "Main shut off"],
        value: "$149 dispatch + repair ($450–$900 est.)",
      },
    },
    owner: {
      callsToday: 58,
      booked: 21,
      afterHours: 12,
      recent: [
        { time: "8:41 PM", caller: "(914) 555-0177", outcome: "No-heat call · tech booked 7 AM" },
        { time: "9:20 PM", caller: "(914) 555-0111", outcome: "Drain clog · booked Mon 9:00" },
        { time: "10:02 PM", caller: "(914) 555-0154", outcome: "Price quote · water heater" },
      ],
    },
  },

  vet: {
    id: "vet",
    label: "Veterinary clinic",
    cardTitle: "Maple & Paw Animal Hospital",
    cardBody: "A regular client reschedules, adds a service, and picks up an overdue vaccine.",
    domain: "mapleandpaw.example",
    brand: {
      business: "Maple & Paw Animal Hospital",
      short: "Maple & Paw",
      logoMark: "M",
      logoSub: "Animal Hospital",
      nav: ["Services", "Our vets", "New clients", "Pharmacy"],
      phone: "(914) 555-0155",
      navCta: "Book a visit",
      eyebrow: "Dogs · Cats · Small pets",
      headline: "Big hearts for",
      accent: "every paw.",
      subhead: "Wellness exams, dentals, surgery and urgent care in a calm, fear-free clinic. Call or book any time.",
      primaryCta: "Call or book",
      secondaryCta: "New client offer",
      rating: "4.9",
      reviews: "720 reviews",
      address: "300 Maple Ave",
      hours: "Mon–Sat · 8–6",
      badgeLabel: "Next opening",
      badgeValue: "Today 3:15 PM",
      photo: "/receptionist/vet.webp",
      serif: true,
      colors: { bg: "#faf7f2", surface: "#ffffff", ink: "#2a2118", muted: "#76695b", primary: "#b45309", primaryInk: "#ffffff", accent: "#f2c48d", line: "#ece4d8" },
      cards: [
        { icon: PawPrint, title: "Wellness exams", body: "Nose-to-tail checkups and personalized care plans.", meta: "$68" },
        { icon: Syringe, title: "Vaccines", body: "Core and lifestyle vaccines, with reminders by text." },
        { icon: ShieldCheck, title: "Urgent care", body: "Same-day sick visits for existing patients.", meta: "Same day" },
      ],
    },
    agentName: "Mia",
    greeting: "Good morning, Maple and Paw Animal Hospital, this is Mia. How can I help?",
    callTime: "Thu · 7:05 AM",
    callNote: "Before opening",
    caller: { name: "Chris Ramirez", number: "(914) 555-0149" },
    hours: { days: [1, 2, 3, 4, 5, 6], open: 8, close: 17, step: 45 },
    services:
      "Wellness exam ($68, 30 min), vaccines (rabies $32, DHPP $36), nail trim ($18, can be added to any visit), dental cleaning (from $425), sick visit ($85). Vets: Dr. Kim, Dr. Alvarez. Example client on file: Chris Ramirez with Biscuit, a 6-year-old golden retriever, rabies booster due this month.",
    rules: [
      "For poisoning, trouble breathing, collapse, bloat or major bleeding, tell the caller to go to the nearest 24-hour emergency hospital now.",
      "Mention vaccines that are due when you see them on the pet's record.",
    ],
    script: {
      lines: [
        { who: "ai", text: "Good morning, Maple and Paw Animal Hospital, this is Mia. How can I help?" },
        { who: "caller", text: "Hi, I need to move Biscuit's appointment on Thursday. Something came up at work." },
        {
          who: "ai",
          text: "No problem. I see Biscuit, your golden retriever, booked today at 4 PM for his annual exam. What day works better?",
          events: [{ kind: "note", text: "Matched client: Chris Ramirez · Biscuit (golden retriever, 6)" }],
          tags: ["Existing client", "Reschedule"],
        },
        { who: "caller", text: "Could we do Saturday morning?" },
        { who: "ai", text: "Saturday I have 9:30 or 10:15 AM with Dr. Kim.", events: [{ kind: "calendar", text: "Checked Saturday: 9:30 and 10:15 AM open" }] },
        { who: "caller", text: "9:30 is great. Oh, and can you add a nail trim?" },
        {
          who: "ai",
          text: "Of course. Biscuit is also due for his rabies booster this month, so I've added that too. You're set for Saturday at 9:30 with Dr. Kim: exam, rabies booster and a nail trim.",
          events: [
            { kind: "calendar", text: "Moved: today 4:00 PM → Sat 9:30 AM · Dr. Kim" },
            { kind: "note", text: "Added: nail trim + rabies booster (due this month)" },
          ],
          tags: ["Vaccine due"],
        },
        { who: "caller", text: "Perfect, thank you!" },
        {
          who: "ai",
          text: "You're welcome! We'll text a reminder Friday evening. Give Biscuit a scratch for us.",
          events: [{ kind: "sms", text: "Reminder scheduled: Friday 6:00 PM to (914) 555-0149" }],
        },
      ],
      outcome: {
        outcome: "Visit moved to Sat 9:30 AM · services added",
        summary: "Existing client rescheduled Biscuit's annual exam. Added a nail trim and the overdue rabies booster; freed today's 4 PM slot.",
        urgency: "Routine",
        tags: ["Existing client", "Reschedule", "Upsell"],
        value: "+$50 added services",
      },
    },
    owner: {
      callsToday: 12,
      booked: 6,
      afterHours: 4,
      recent: [
        { time: "6:30 AM", caller: "(914) 555-0106", outcome: "Refill request · sent to Dr. Alvarez" },
        { time: "6:48 AM", caller: "(914) 555-0172", outcome: "Sick visit booked · 8:45 AM" },
        { time: "6:59 AM", caller: "(914) 555-0128", outcome: "Boarding question answered" },
      ],
    },
  },

  auto: {
    id: "auto",
    label: "Auto repair",
    cardTitle: "Ridgeline Auto Care",
    cardBody: "Lunch rush: a brake-job price question becomes a booked drop-off with a shuttle.",
    domain: "ridgelineautocare.example",
    brand: {
      business: "Ridgeline Auto Care",
      short: "Ridgeline",
      logoMark: "R",
      logoSub: "Auto Care",
      nav: ["Services", "Specials", "Warranty", "About"],
      phone: "(914) 555-0166",
      navCta: "Schedule service",
      eyebrow: "ASE-certified · Since 1998",
      headline: "Honest repairs.",
      accent: "Straight answers.",
      subhead: "Brakes, tires, diagnostics and maintenance for every make, with a 3-year warranty and a free shuttle while you wait.",
      primaryCta: "Call or book",
      secondaryCta: "Current specials",
      rating: "4.8",
      reviews: "930 reviews",
      address: "1210 Route 9",
      hours: "Mon–Sat · 7:30–6",
      badgeLabel: "Next drop-off",
      badgeValue: "Tomorrow 7:30 AM",
      photo: "/receptionist/auto.webp",
      serif: false,
      colors: { bg: "#f4f4f5", surface: "#ffffff", ink: "#18181b", muted: "#62626b", primary: "#b91c1c", primaryInk: "#ffffff", accent: "#facc15", line: "#e4e4e7" },
      cards: [
        { icon: Car, title: "Brakes & tires", body: "Free brake inspection with every visit.", meta: "Free check" },
        { icon: Wrench, title: "Diagnostics", body: "Check-engine light? We'll tell you what it means.", meta: "$89" },
        { icon: CalendarClock, title: "Free shuttle", body: "Rides within 5 miles while your car is in the shop." },
      ],
    },
    agentName: "Jo",
    greeting: "Ridgeline Auto Care, this is Jo. How can I help?",
    callTime: "Wed · 12:40 PM",
    callNote: "Lunch rush · all bays busy",
    caller: { name: "Marcus Lee", number: "(914) 555-0177" },
    hours: { days: [1, 2, 3, 4, 5, 6], open: 7, close: 15, step: 30 },
    services:
      "Free brake inspection; front pads + rotor resurfacing $220–$340 on most sedans; pads + new rotors $380–$520; oil change $69; diagnostics $89; tire rotation $35. Drop-offs every 30 minutes from 7:30 AM; most brake jobs ready the same afternoon. Free shuttle within 5 miles.",
    rules: [
      "Give price ranges, never exact prices, and say the final price follows a free inspection.",
      "Never say a car is safe or unsafe to drive; if brakes are grinding or the pedal sinks, suggest not driving it and offer towing info.",
    ],
    script: {
      lines: [
        { who: "ai", text: "Ridgeline Auto Care, this is Jo. How can I help?" },
        { who: "caller", text: "Hi, my brakes are squealing when I stop. How much is a brake job?" },
        { who: "ai", text: "Squealing usually means the pads are worn. What's the year, make and model?", tags: ["Brakes", "Price shopping"] },
        { who: "caller", text: "A 2018 Civic." },
        {
          who: "ai",
          text: "For a 2018 Civic, front pads with rotor resurfacing usually run $220 to $340. We confirm with a free inspection first. Want to book it?",
          events: [{ kind: "note", text: "Quoted: front brakes $220–$340 (2018 Civic)" }],
        },
        { who: "caller", text: "Yeah, can I drop it off tomorrow morning?" },
        {
          who: "ai",
          text: "Tomorrow I have a 7:30 or 8:00 AM drop-off, and it's usually ready by early afternoon. We also run a free shuttle within 5 miles.",
          events: [{ kind: "calendar", text: "Checked tomorrow: 7:30 and 8:00 AM open" }],
        },
        { who: "caller", text: "7:30, and yes to the shuttle. Marcus Lee, 914-555-0177." },
        {
          who: "ai",
          text: "You're booked, Marcus: 7:30 tomorrow, with a shuttle ride. I'm texting a confirmation, and we'll call before any work beyond the quote.",
          events: [
            { kind: "calendar", text: "Booked: brake service · tomorrow 7:30 AM drop-off" },
            { kind: "note", text: "Shuttle reserved: 7:35 AM, home ↔ shop" },
            { kind: "sms", text: "Confirmation texted to (914) 555-0177" },
          ],
          tags: ["Shuttle"],
        },
        { who: "caller", text: "Awesome, thanks." },
        { who: "ai", text: "See you tomorrow, Marcus!" },
      ],
      outcome: {
        outcome: "Brake service booked · tomorrow 7:30 AM",
        summary: "Price-shopping caller with squealing brakes on a 2018 Civic. Quoted $220–$340, booked a 7:30 AM drop-off with shuttle.",
        urgency: "Soon",
        tags: ["Brakes", "Price quoted", "Shuttle"],
        value: "$220–$340",
      },
    },
    owner: {
      callsToday: 44,
      booked: 17,
      afterHours: 3,
      recent: [
        { time: "11:52 AM", caller: "(914) 555-0119", outcome: "Oil change · booked 3:00 PM" },
        { time: "12:08 PM", caller: "(914) 555-0193", outcome: "Status check · ready at 4" },
        { time: "12:21 PM", caller: "(914) 555-0142", outcome: "Tire quote sent by text" },
      ],
    },
  },
};

export const RECEPTION_IDS = Object.keys(RECEPTION_VERTICALS);

// ---------------------------------------------------------------------------
// Deterministic availability, shared by the live API.
// ---------------------------------------------------------------------------

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

/** Open appointment times ("HH:MM") on a date ("YYYY-MM-DD"), or null if closed. */
export function openTimes(v: ReceptionVertical, isoDate: string): string[] | null {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (!v.hours.days.includes(date.getUTCDay())) return null;
  const out: string[] = [];
  for (let t = v.hours.open * 60; t <= v.hours.close * 60; t += v.hours.step) {
    const hhmm = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    if (hash(`${v.id}|${isoDate}|${hhmm}`) > 0.5) out.push(hhmm);
  }
  return out;
}
