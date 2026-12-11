// Configuration for the online-booking demo: four fictional businesses, each with its own
// booking style. Everything runs in the browser; no booking is stored and no card is charged.

export type Service = {
  id: string;
  name: string;
  minutes: number;
  price: number;
  blurb: string;
  tag?: string;
};

export type Staff = { id: string; name: string; role: string; color: string };

export type AddOn = { id: string; name: string; price: number };

/** A bookable group session or class (class-style businesses). */
export type SessionTemplate = {
  id: string;
  time: string; // "17:30"
  name: string;
  minutes: number;
  capacity: number;
  price: number;
  lead: string; // coach or instructor
  /** Spots already taken, before randomness. */
  baseBooked: number;
  note?: string;
};

export type ExtraField = {
  key: string;
  label: string;
  placeholder: string;
  options?: string[];
};

export type OwnerSeed = { time: string; client: string; what: string; staff?: string };

export type BookingVertical = {
  id: string;
  label: string;
  cardTitle: string;
  cardBody: string;
  business: string;
  short: string;
  domain: string;
  mode: "appointment" | "class";
  photos: { hero: string; a: string; b: string; aCaption: string; bCaption: string };
  site: {
    logoMark: string;
    logoSub: string;
    nav: string[];
    eyebrow: string;
    headline: string;
    accent: string;
    subhead: string;
    secondaryCta: string;
    rating: string;
    reviews: string;
    address: string;
    hours: string;
    nextOpen: string;
    serif: boolean;
    dark: boolean;
    colors: { bg: string; surface: string; ink: string; muted: string; primary: string; primaryInk: string; accent: string; line: string };
  };
  /** Days of the week the business is closed (0 = Sunday). */
  closedDays: number[];
  services: Service[];
  addOns?: AddOn[];
  staff?: Staff[];
  staffLabel?: string;
  /** Appointment hours: first and last start time, step in minutes. */
  hours?: { open: number; close: number; step: number };
  sessions?: SessionTemplate[];
  spotPicker?: { rows: number; cols: number; label: string };
  /** Class-style: offer a twice-a-week package with a per-session discount. */
  package?: { label: string; discount: number };
  extraFields: ExtraField[];
  payment: { deposit?: number; policy: string };
  owner: { weekBookings: number; weekRevenue: number; utilization: number; seeds: OwnerSeed[] };
  script: {
    serviceId?: string;
    addOnIds?: string[];
    staffId?: string;
    time?: string;
    sessionId?: string;
    spot?: number;
    packageOn?: boolean;
    name: string;
    email: string;
    phone: string;
    extra: Record<string, string>;
  };
};

export const BOOKING_VERTICALS: Record<string, BookingVertical> = {
  soccer: {
    id: "soccer",
    label: "Sports training",
    cardTitle: "Northside Soccer Lab",
    cardBody: "Youth sessions with live spots left, waitlists, athlete details and weekly packages.",
    business: "Northside Soccer Lab",
    short: "Northside",
    domain: "northsidesoccerlab.example",
    mode: "class",
    photos: {
      hero: "/booking/soccer-hero.webp",
      a: "/booking/soccer-coach.webp",
      b: "/booking/soccer-gear.webp",
      aCaption: "Small groups, real coaching",
      bCaption: "3,200 sq ft indoor turf",
    },
    site: {
      logoMark: "N",
      logoSub: "Soccer Lab",
      nav: ["Programs", "Coaches", "Packages", "Facility"],
      eyebrow: "Ages 6–16 · Indoor turf",
      headline: "Train smarter.",
      accent: "Play sharper.",
      subhead:
        "1-on-1 and small-group sessions built around touches, decisions and confidence. See live spots and lock in your player's place in under a minute.",
      secondaryCta: "View packages",
      rating: "4.9",
      reviews: "212 parent reviews",
      address: "48 Mill St · Riverton",
      hours: "Mon–Sat · 3–8 PM",
      nextOpen: "Today 5:30 PM · 2 spots",
      serif: false,
      dark: false,
      colors: {
        bg: "#f6f8f4",
        surface: "#ffffff",
        ink: "#0f1a14",
        muted: "#5d6b62",
        primary: "#14532d",
        primaryInk: "#ffffff",
        accent: "#f97316",
        line: "#e2e8e1",
      },
    },
    closedDays: [0],
    services: [],
    sessions: [
      { id: "s1", time: "15:30", name: "1-on-1 Technical", minutes: 60, capacity: 1, price: 90, lead: "Coach Andre", baseBooked: 1 },
      { id: "s2", time: "16:30", name: "3-Player Finishing", minutes: 60, capacity: 3, price: 65, lead: "Coach Andre", baseBooked: 1, note: "Ages 10–13" },
      { id: "s3", time: "17:30", name: "Small Group: Ball Mastery", minutes: 60, capacity: 6, price: 50, lead: "Coach Lina", baseBooked: 4, note: "Ages 8–11" },
      { id: "s4", time: "18:30", name: "2-Player Passing Lab", minutes: 60, capacity: 2, price: 75, lead: "Coach Lina", baseBooked: 2 },
    ],
    package: { label: "Train twice a week", discount: 10 },
    extraFields: [
      { key: "athlete", label: "Player's name", placeholder: "First and last name" },
      { key: "age", label: "Age", placeholder: "Age", options: ["7", "8", "9", "10", "11", "12", "13", "14"] },
      { key: "level", label: "Level", placeholder: "Level", options: ["Beginner", "Intermediate", "Advanced"] },
    ],
    payment: { policy: "Free cancellation up to 24 hours before the session." },
    owner: {
      weekBookings: 46,
      weekRevenue: 3120,
      utilization: 81,
      seeds: [
        { time: "15:30", client: "Mateo R.", what: "1-on-1 Technical", staff: "Andre" },
        { time: "16:30", client: "Ava K.", what: "3-Player Finishing", staff: "Andre" },
        { time: "17:30", client: "4 players", what: "Ball Mastery", staff: "Lina" },
        { time: "18:30", client: "Theo & Sam", what: "2-Player Passing Lab", staff: "Lina" },
      ],
    },
    script: {
      sessionId: "s3",
      packageOn: true,
      name: "Jordan Ellis",
      email: "jordan.ellis@example.com",
      phone: "(555) 214-0193",
      extra: { athlete: "Maya Ellis", age: "10", level: "Intermediate" },
    },
  },

  salon: {
    id: "salon",
    label: "Hair salon",
    cardTitle: "Maison Rae Studio",
    cardBody: "Pick a service and stylist, see real availability, and secure the chair with a deposit.",
    business: "Maison Rae Studio",
    short: "Maison Rae",
    domain: "maisonraestudio.example",
    mode: "appointment",
    photos: {
      hero: "/booking/salon-hero.webp",
      a: "/booking/salon-style.webp",
      b: "/booking/salon-products.webp",
      aCaption: "Lived-in color & cuts",
      bCaption: "Clean, botanical products",
    },
    site: {
      logoMark: "MR",
      logoSub: "Hair Studio",
      nav: ["Services", "Stylists", "Gallery", "Gift cards"],
      eyebrow: "Cut · Color · Care",
      headline: "Hair that feels",
      accent: "like you, only better.",
      subhead:
        "A light-filled studio for lived-in color, precision cuts and the kind of blowout you'll want to recreate at home. Book your stylist online, any time.",
      secondaryCta: "Meet the stylists",
      rating: "4.9",
      reviews: "540 reviews",
      address: "212 Linden Ave",
      hours: "Tue–Sat · 9–7",
      nextOpen: "Tomorrow 10:30 AM",
      serif: true,
      dark: false,
      colors: {
        bg: "#faf6f1",
        surface: "#ffffff",
        ink: "#2b211c",
        muted: "#7c6c62",
        primary: "#9a4f34",
        primaryInk: "#ffffff",
        accent: "#c9a27e",
        line: "#ece3da",
      },
    },
    closedDays: [0, 1],
    services: [
      { id: "cut", name: "Signature cut & style", minutes: 60, price: 85, blurb: "Consultation, wash, precision cut, blowout" },
      { id: "color", name: "Gloss & root color", minutes: 90, price: 145, blurb: "All-over gloss with root touch-up", tag: "Popular" },
      { id: "balayage", name: "Balayage", minutes: 180, price: 260, blurb: "Hand-painted, lived-in dimension" },
      { id: "blowout", name: "Blowout", minutes: 45, price: 55, blurb: "Wash and a smooth, bouncy finish" },
    ],
    staff: [
      { id: "rae", name: "Rae", role: "Owner · Color", color: "#9a4f34" },
      { id: "june", name: "June", role: "Senior stylist", color: "#5f7a61" },
      { id: "leo", name: "Leo", role: "Cut specialist", color: "#4a5a7a" },
    ],
    staffLabel: "Stylist",
    hours: { open: 9, close: 17, step: 30 },
    extraFields: [{ key: "notes", label: "Anything we should know?", placeholder: "Hair goals, inspiration, sensitivities" }],
    payment: { deposit: 25, policy: "A $25 deposit holds your chair and goes toward your service. Free changes up to 48 hours before." },
    owner: {
      weekBookings: 63,
      weekRevenue: 7840,
      utilization: 88,
      seeds: [
        { time: "09:00", client: "Priya S.", what: "Balayage", staff: "Rae" },
        { time: "11:00", client: "Hannah L.", what: "Signature cut", staff: "Leo" },
        { time: "13:30", client: "Mo B.", what: "Blowout", staff: "June" },
        { time: "15:00", client: "Claire D.", what: "Gloss & root", staff: "Rae" },
      ],
    },
    script: {
      serviceId: "color",
      staffId: "june",
      time: "10:30",
      name: "Alex Moreno",
      email: "alex.moreno@example.com",
      phone: "(555) 381-2290",
      extra: { notes: "Soft warm gloss, nothing too red" },
    },
  },

  cycle: {
    id: "cycle",
    label: "Fitness studio",
    cardTitle: "Ember Cycle & Strength",
    cardBody: "Class schedule with spots left, a pick-your-bike map and instant waitlists.",
    business: "Ember Cycle & Strength",
    short: "Ember",
    domain: "embercycle.example",
    mode: "class",
    photos: {
      hero: "/booking/cycle-hero.webp",
      a: "/booking/cycle-strength.webp",
      b: "/booking/cycle-grip.webp",
      aCaption: "Strength, in small groups",
      bCaption: "45 minutes. All in.",
    },
    site: {
      logoMark: "E",
      logoSub: "Cycle & Strength",
      nav: ["Schedule", "Classes", "Pricing", "Instructors"],
      eyebrow: "Rhythm cycling · Strength",
      headline: "Ride to the beat.",
      accent: "Leave lighter.",
      subhead:
        "45-minute rides in a dark, loud, ember-lit room, plus strength classes that actually build you. Pick your bike before you walk in.",
      secondaryCta: "First ride $15",
      rating: "4.8",
      reviews: "1.3k riders",
      address: "9 Foundry Lane",
      hours: "Daily · 6 AM–8 PM",
      nextOpen: "Today 6:15 PM · 4 bikes",
      serif: false,
      dark: true,
      colors: {
        bg: "#0e0c0b",
        surface: "#1a1614",
        ink: "#f5eee8",
        muted: "#a8988c",
        primary: "#f26b1d",
        primaryInk: "#120a05",
        accent: "#ffb067",
        line: "#2c2521",
      },
    },
    closedDays: [],
    services: [],
    sessions: [
      { id: "c1", time: "06:00", name: "Sunrise Ride", minutes: 45, capacity: 24, price: 28, lead: "Kai", baseBooked: 24 },
      { id: "c2", time: "07:15", name: "Strength 45", minutes: 45, capacity: 14, price: 28, lead: "Dana", baseBooked: 9 },
      { id: "c3", time: "12:00", name: "Lunch Express", minutes: 30, capacity: 24, price: 22, lead: "Kai", baseBooked: 11 },
      { id: "c4", time: "18:15", name: "Rhythm Ride: Throwbacks", minutes: 45, capacity: 24, price: 28, lead: "Nova", baseBooked: 20 },
    ],
    spotPicker: { rows: 4, cols: 6, label: "Bike" },
    extraFields: [{ key: "shoe", label: "Shoe size (we'll have them ready)", placeholder: "Size", options: ["6", "7", "8", "9", "10", "11", "12"] }],
    payment: { policy: "Free cancellation up to 12 hours before class. Waitlisted riders are moved in automatically." },
    owner: {
      weekBookings: 412,
      weekRevenue: 10480,
      utilization: 86,
      seeds: [
        { time: "06:00", client: "24 / 24 riders", what: "Sunrise Ride · full", staff: "Kai" },
        { time: "07:15", client: "9 / 14", what: "Strength 45", staff: "Dana" },
        { time: "12:00", client: "11 / 24", what: "Lunch Express", staff: "Kai" },
        { time: "18:15", client: "20 / 24", what: "Rhythm Ride", staff: "Nova" },
      ],
    },
    script: {
      sessionId: "c4",
      spot: 9,
      name: "Sam Rivera",
      email: "sam.rivera@example.com",
      phone: "(555) 902-7731",
      extra: { shoe: "9" },
    },
  },

  spa: {
    id: "spa",
    label: "Day spa",
    cardTitle: "Stillwater Day Spa",
    cardBody: "Treatments by length, therapist choice and add-ons, all priced live as you go.",
    business: "Stillwater Day Spa",
    short: "Stillwater",
    domain: "stillwaterdayspa.example",
    mode: "appointment",
    photos: {
      hero: "/booking/spa-hero.webp",
      a: "/booking/spa-stones.webp",
      b: "/booking/spa-robe.webp",
      aCaption: "Hot stone rituals",
      bCaption: "Linger in the tea lounge",
    },
    site: {
      logoMark: "S",
      logoSub: "Day Spa",
      nav: ["Treatments", "Rituals", "Memberships", "Gift cards"],
      eyebrow: "Massage · Facials · Rituals",
      headline: "Slow down.",
      accent: "Breathe out.",
      subhead:
        "Quiet treatment rooms, warm stone and unhurried hands. Choose your treatment, your therapist and the extras that make it yours.",
      secondaryCta: "Gift a ritual",
      rating: "5.0",
      reviews: "380 reviews",
      address: "77 Harbor Rd",
      hours: "Wed–Mon · 10–8",
      nextOpen: "Tomorrow 2:00 PM",
      serif: true,
      dark: false,
      colors: {
        bg: "#f4f3ee",
        surface: "#ffffff",
        ink: "#22302a",
        muted: "#6b766f",
        primary: "#3f5f4f",
        primaryInk: "#ffffff",
        accent: "#b8a07a",
        line: "#e3e2da",
      },
    },
    closedDays: [2],
    services: [
      { id: "m60", name: "Stillwater massage · 60 min", minutes: 60, price: 120, blurb: "Swedish and deep tissue, tailored to you" },
      { id: "m90", name: "Stillwater massage · 90 min", minutes: 90, price: 165, blurb: "Extra time where you need it most", tag: "Best value" },
      { id: "facial", name: "Botanical facial", minutes: 60, price: 135, blurb: "Cleanse, exfoliate, mask and massage" },
    ],
    addOns: [
      { id: "stones", name: "Hot stones", price: 25 },
      { id: "aroma", name: "Aromatherapy", price: 15 },
      { id: "scalp", name: "Scalp ritual", price: 20 },
    ],
    staff: [
      { id: "mira", name: "Mira", role: "Lead therapist", color: "#3f5f4f" },
      { id: "owen", name: "Owen", role: "Deep tissue", color: "#8a6f4e" },
      { id: "tess", name: "Tess", role: "Esthetician", color: "#6a5a7a" },
    ],
    staffLabel: "Therapist",
    hours: { open: 10, close: 18, step: 60 },
    extraFields: [
      { key: "pressure", label: "Preferred pressure", placeholder: "Pressure", options: ["Light", "Medium", "Firm"] },
      { key: "notes", label: "Areas to focus or avoid", placeholder: "e.g. tight shoulders" },
    ],
    payment: { policy: "Paid in full to reserve your room. Free changes up to 24 hours before." },
    owner: {
      weekBookings: 58,
      weekRevenue: 8920,
      utilization: 79,
      seeds: [
        { time: "10:00", client: "Rina P.", what: "Massage · 90 min", staff: "Owen" },
        { time: "12:00", client: "Beth A.", what: "Botanical facial", staff: "Tess" },
        { time: "15:00", client: "Marcus T.", what: "Massage · 60 min", staff: "Mira" },
        { time: "17:00", client: "Jo W.", what: "Massage · 60 min", staff: "Owen" },
      ],
    },
    script: {
      serviceId: "m90",
      addOnIds: ["stones"],
      staffId: "mira",
      time: "14:00",
      name: "Taylor Brooks",
      email: "taylor.brooks@example.com",
      phone: "(555) 640-1187",
      extra: { pressure: "Medium", notes: "Tight shoulders from desk work" },
    },
  },
};

export const BOOKING_IDS = Object.keys(BOOKING_VERTICALS);

// ---------------------------------------------------------------------------
// Availability helpers (deterministic, so the demo looks the same on every load)
// ---------------------------------------------------------------------------

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export type DayOption = { date: Date; key: string; closed: boolean };

/** The next 7 days starting today, with closed days marked. */
export function upcomingDays(v: BookingVertical, from = new Date()): DayOption[] {
  const days: DayOption[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    days.push({ date: d, key: d.toISOString().slice(0, 10), closed: v.closedDays.includes(d.getDay()) });
  }
  return days;
}

/** The first open day from tomorrow on: where the autoplay books. */
export function scriptDayIndex(days: DayOption[]) {
  const i = days.findIndex((d, idx) => idx >= 1 && !d.closed);
  return i === -1 ? 0 : i;
}

export function slotTimes(v: BookingVertical): string[] {
  if (!v.hours) return [];
  const out: string[] = [];
  for (let m = v.hours.open * 60; m <= v.hours.close * 60; m += v.hours.step) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

/** Whether an appointment slot is free. The autoplay's own slot is always free. */
export function slotOpen(v: BookingVertical, staffId: string, dayKey: string, time: string, protect?: string): boolean {
  if (protect && protect === `${staffId}|${time}`) return true;
  if (staffId === "any") {
    return (v.staff ?? []).some((s) => slotOpen(v, s.id, dayKey, time, protect));
  }
  return hash(`${v.id}|${staffId}|${dayKey}|${time}`) > 0.42;
}

/** Booked count for a class/session on a given day. */
export function sessionBooked(v: BookingVertical, s: SessionTemplate, dayKey: string, isScript: boolean) {
  if (s.baseBooked >= s.capacity && s.capacity > 1) return s.capacity; // always-full example
  const jitter = Math.round((hash(`${v.id}|${s.id}|${dayKey}`) - 0.5) * 2);
  const booked = Math.max(0, Math.min(s.capacity, s.baseBooked + jitter));
  // Keep the autoplay's session bookable.
  return isScript ? Math.min(booked, s.capacity - 2) : booked;
}

/** Taken spots (bikes) for a class on a given day. */
export function takenSpots(v: BookingVertical, s: SessionTemplate, booked: number, dayKey: string, protect?: number) {
  const total = (v.spotPicker?.rows ?? 0) * (v.spotPicker?.cols ?? 0);
  const order = Array.from({ length: total }, (_, i) => i + 1).sort(
    (a, b) => hash(`${dayKey}|${s.id}|${a}`) - hash(`${dayKey}|${s.id}|${b}`)
  );
  return new Set(order.filter((n) => n !== protect).slice(0, booked));
}

export function fmtTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, "0")} ${ap}`;
}

export function fmtMoney(n: number) {
  return `$${n.toLocaleString("en-US")}`;
}

export function fmtDay(d: Date, style: "short" | "long" = "short") {
  return d.toLocaleDateString("en-US", style === "long" ? { weekday: "long", month: "long", day: "numeric" } : { weekday: "short", month: "short", day: "numeric" });
}
