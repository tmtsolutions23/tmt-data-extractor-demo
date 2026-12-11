// Configuration for the instant-quote demo: four fictional home-service businesses, each with
// the questions it asks, a rate card the AI prices against, and a scripted quote for the autoplay.

import { Leaf, Scissors, Sprout, PaintRoller, Paintbrush, Hammer, Home, CloudRain, ShieldCheck, Sparkles, SprayCan, CalendarHeart } from "lucide-react";
import type { SiteBrand } from "@/components/demo/BusinessSite";

export type QuoteQuestion = { key: string; label: string; options: string[] };
export type LineItem = { label: string; low: number; high: number };
export type Estimate = {
  observations: string[];
  lineItems: LineItem[];
  low: number;
  high: number;
  assumptions: string[];
  crew: string;
  upsell: string;
  confidence: "High" | "Medium" | "Low";
};

export type QuoteVertical = {
  id: string;
  label: string;
  cardTitle: string;
  cardBody: string;
  domain: string;
  brand: SiteBrand;
  services: { id: string; name: string }[];
  questions: QuoteQuestion[];
  samplePhoto: string;
  photoHint: string;
  rateCard: string;
  visit: string;
  script: { services: string[]; answers: Record<string, string>; notes: string; name: string; phone: string; address: string; estimate: Estimate };
  owner: { leadsWeek: number; quotesSent: number; pipeline: number; closeRate: number };
};

export const QUOTE_VERTICALS: Record<string, QuoteVertical> = {
  landscaping: {
    id: "landscaping",
    label: "Landscaping",
    cardTitle: "Greenline Landscapes",
    cardBody: "A photo of an overgrown yard becomes an itemized cleanup and lawn-renovation quote.",
    domain: "greenlinelandscapes.example",
    brand: {
      business: "Greenline Landscapes",
      short: "Greenline",
      logoMark: "G",
      logoSub: "Landscapes",
      nav: ["Services", "Projects", "Maintenance", "About"],
      phone: "(914) 555-0182",
      navCta: "Free estimate",
      eyebrow: "Design · Install · Maintain",
      headline: "Love your yard",
      accent: "again.",
      subhead: "Cleanups, lawn renovation, planting and weekly care across Westchester. Snap a photo and get a price in seconds, not days.",
      primaryCta: "Instant estimate",
      secondaryCta: "See our work",
      rating: "4.9",
      reviews: "410 reviews",
      address: "Bedford Hills",
      hours: "Mon–Sat · 7–6",
      badgeLabel: "Estimates sent today",
      badgeValue: "23 · avg. 41 seconds",
      photo: "/quotes/landscaping-hero.webp",
      serif: false,
      colors: { bg: "#f4f7f1", surface: "#ffffff", ink: "#132a17", muted: "#5d6e5f", primary: "#2f6b33", primaryInk: "#ffffff", accent: "#a3c76d", line: "#dfe8d9" },
      cards: [
        { icon: Leaf, title: "Cleanups", body: "Spring and fall cleanups, haul-away included.", meta: "From $350" },
        { icon: Sprout, title: "Lawn renovation", body: "Aeration, overseeding and a real plan for bare spots.", meta: "From $0.12/ft²" },
        { icon: Scissors, title: "Weekly care", body: "Mowing, edging and hedge trimming on a schedule.", meta: "From $55" },
      ],
    },
    services: [
      { id: "cleanup", name: "Yard cleanup" },
      { id: "lawn", name: "Lawn renovation" },
      { id: "hedges", name: "Hedge & shrub trimming" },
      { id: "beds", name: "Beds & mulch" },
      { id: "mowing", name: "Weekly mowing" },
    ],
    questions: [
      { key: "size", label: "Yard size", options: ["Small (under 2,500 ft²)", "Medium (2,500–6,000 ft²)", "Large (6,000+ ft²)"] },
      { key: "condition", label: "Condition", options: ["Well kept", "Needs some love", "Very overgrown"] },
      { key: "timing", label: "Timing", options: ["ASAP", "Within 2 weeks", "This season"] },
    ],
    samplePhoto: "/quotes/landscaping-job.webp",
    photoHint: "A wide shot of the area that needs work",
    rateCard:
      "Cleanup and haul-away: small yard $350–$550, medium $450–$750, large $700–$1,200; very overgrown adds 25–40%. Lawn renovation (core aeration + overseed + starter fertilizer): $0.12–$0.20 per sq ft. Hedge trimming: $3.50–$6 per linear foot depending on height. Bed weeding and edging: $1.00–$1.50 per sq ft; mulch installed: $95–$120 per cubic yard. Weekly mowing: $55–$90 per visit by yard size. Minimum job $250.",
    visit: "a free on-site walkthrough",
    script: {
      services: ["cleanup", "lawn", "hedges", "beds"],
      answers: { size: "Medium (2,500–6,000 ft²)", condition: "Very overgrown", timing: "Within 2 weeks" },
      notes: "We just bought the house. Want the backyard usable for the kids by summer.",
      name: "Nina Patel",
      phone: "(914) 555-0134",
      address: "18 Birch Rd, Bedford Hills",
      estimate: {
        observations: [
          "About 3,500 ft² of lawn, roughly 40% bare or weedy",
          "Hedges and vines overgrowing ~70 ft of fence line",
          "Neglected bed along the fence, ~250 ft²",
          "Good sun exposure; soil looks compacted near the patio",
        ],
        lineItems: [
          { label: "Full yard cleanup & haul-away", low: 480, high: 680 },
          { label: "Aerate, overseed & starter fertilizer (3,500 ft²)", low: 420, high: 700 },
          { label: "Hedge & vine trimming (~70 ft)", low: 250, high: 420 },
          { label: "Bed weeding, edging + 3 yd³ mulch", low: 540, high: 720 },
        ],
        low: 1690,
        high: 2520,
        assumptions: ["Measurements estimated from the photo", "Haul-away of up to 2 truckloads", "Seed germination needs regular watering for 3 weeks"],
        crew: "2-person crew · about 1.5 days",
        upsell: "Weekly mowing from $65/visit keeps the new lawn on track.",
        confidence: "Medium",
      },
    },
    owner: { leadsWeek: 31, quotesSent: 29, pipeline: 48200, closeRate: 38 },
  },

  painting: {
    id: "painting",
    label: "Painting",
    cardTitle: "Brushline Painting Co.",
    cardBody: "A tired living room photo becomes a prep-and-paint quote, priced by surface and condition.",
    domain: "brushlinepainting.example",
    brand: {
      business: "Brushline Painting Co.",
      short: "Brushline",
      logoMark: "B",
      logoSub: "Painting Co.",
      nav: ["Interior", "Exterior", "Cabinets", "Colors"],
      phone: "(914) 555-0145",
      navCta: "Get a quote",
      eyebrow: "Interior · Exterior · Cabinets",
      headline: "Fresh walls,",
      accent: "zero hassle.",
      subhead: "Careful prep, clean lines and crews who leave your home tidier than they found it. Get a real price from one photo.",
      primaryCta: "Instant quote",
      secondaryCta: "Color consult",
      rating: "4.9",
      reviews: "520 reviews",
      address: "White Plains",
      hours: "Mon–Sat · 8–5",
      badgeLabel: "Next crew opening",
      badgeValue: "Next Tuesday",
      photo: "/quotes/painting-hero.webp",
      serif: true,
      colors: { bg: "#f7f6f2", surface: "#ffffff", ink: "#22261f", muted: "#6b6f64", primary: "#4d6b4f", primaryInk: "#ffffff", accent: "#d7b98e", line: "#e6e3da" },
      cards: [
        { icon: PaintRoller, title: "Interior painting", body: "Walls, ceilings and trim with premium low-VOC paint.", meta: "2-yr warranty" },
        { icon: Hammer, title: "Drywall repair", body: "Holes, cracks and water damage patched invisibly." },
        { icon: Paintbrush, title: "Cabinets", body: "Factory-smooth sprayed finishes in a week.", meta: "From $3,800" },
      ],
    },
    services: [
      { id: "walls", name: "Walls" },
      { id: "ceilings", name: "Ceilings" },
      { id: "trim", name: "Trim & doors" },
      { id: "drywall", name: "Drywall repair" },
    ],
    questions: [
      { key: "rooms", label: "Rooms", options: ["1 room", "2–3 rooms", "4+ rooms"] },
      { key: "height", label: "Ceiling height", options: ["Standard (8 ft)", "9–10 ft", "Vaulted"] },
      { key: "condition", label: "Wall condition", options: ["Good", "Minor patching", "Major repairs"] },
    ],
    samplePhoto: "/quotes/painting-job.webp",
    photoHint: "The room from a corner, showing the walls",
    rateCard:
      "Walls (2 coats, premium paint): $2.00–$3.00 per sq ft of wall; a typical 12×14 room with 8 ft ceilings has ~400 sq ft of wall. Ceilings: $1.50–$2.25 per sq ft of floor area. Trim and baseboards: $2–$3.50 per linear foot; doors $90–$140 each; window casings $60–$110 each. Prep: minor patching included; major repairs (peeling, water damage, skim coat) $1.00–$2.00 per sq ft of affected wall plus stain-blocking primer $0.40–$0.65 per sq ft. 9–10 ft ceilings add 15%; vaulted adds 30%. Minimum job $600.",
    visit: "a free color and measuring visit",
    script: {
      services: ["walls", "trim", "drywall"],
      answers: { rooms: "1 room", height: "Standard (8 ft)", condition: "Major repairs" },
      notes: "Selling the house this spring. Want it neutral and clean.",
      name: "Greg Holloway",
      phone: "(914) 555-0161",
      address: "52 Grove St, White Plains",
      estimate: {
        observations: [
          "Living room about 16×14 ft, ~440 ft² of wall",
          "Peeling paint and water staining on two walls",
          "Many nail holes and surface damage to patch",
          "Yellowed trim around the window and baseboards",
        ],
        lineItems: [
          { label: "Scrape, patch & skim-coat damaged walls", low: 420, high: 720 },
          { label: "Stain-blocking primer", low: 180, high: 290 },
          { label: "Walls, 2 coats premium paint (~440 ft²)", low: 880, high: 1320 },
          { label: "Trim, baseboards & window casing", low: 220, high: 360 },
        ],
        low: 1700,
        high: 2690,
        assumptions: ["Water staining is from an old, fixed leak", "Furniture moved by our crew", "One neutral color for walls, white trim"],
        crew: "1 painter · about 3 days",
        upsell: "Add the ceiling for $340–$500 while we're set up.",
        confidence: "Medium",
      },
    },
    owner: { leadsWeek: 26, quotesSent: 24, pipeline: 61500, closeRate: 34 },
  },

  roofing: {
    id: "roofing",
    label: "Roofing",
    cardTitle: "Ironwood Roofing",
    cardBody: "A phone photo of a worn roof becomes a replacement estimate with financing.",
    domain: "ironwoodroofing.example",
    brand: {
      business: "Ironwood Roofing",
      short: "Ironwood",
      logoMark: "I",
      logoSub: "Roofing & Gutters",
      nav: ["Replacement", "Repairs", "Gutters", "Financing"],
      phone: "(914) 555-0197",
      navCta: "Free inspection",
      eyebrow: "Licensed · Insured · 25-yr warranty",
      headline: "A roof you",
      accent: "never think about.",
      subhead: "Full replacements, storm repairs and seamless gutters, installed in two days with a 25-year workmanship warranty.",
      primaryCta: "Instant estimate",
      secondaryCta: "Financing options",
      rating: "4.8",
      reviews: "690 reviews",
      address: "Serving Westchester",
      hours: "Mon–Sat · 7–6",
      badgeLabel: "Financing from",
      badgeValue: "$189/mo · 0% for 12 mo",
      photo: "/quotes/roofing-hero.webp",
      serif: false,
      colors: { bg: "#f5f5f4", surface: "#ffffff", ink: "#1c1917", muted: "#66605b", primary: "#9a3412", primaryInk: "#ffffff", accent: "#fbbf24", line: "#e7e5e4" },
      cards: [
        { icon: Home, title: "Roof replacement", body: "Architectural shingles, done in about two days.", meta: "25-yr warranty" },
        { icon: CloudRain, title: "Storm & leak repair", body: "Fast tarping and repairs; we work with insurers." },
        { icon: ShieldCheck, title: "Seamless gutters", body: "Custom-formed on site, with guards available.", meta: "From $9/ft" },
      ],
    },
    services: [
      { id: "replace", name: "Full replacement" },
      { id: "repair", name: "Repair" },
      { id: "gutters", name: "Gutters" },
      { id: "inspect", name: "Inspection" },
    ],
    questions: [
      { key: "home", label: "Home size", options: ["1 story (~1,500 ft²)", "2 story (2,000–2,800 ft²)", "Large (3,000+ ft²)"] },
      { key: "age", label: "Roof age", options: ["Under 10 years", "10–20 years", "20+ years"] },
      { key: "leaks", label: "Leaks?", options: ["No", "Minor / stains", "Active leak"] },
    ],
    samplePhoto: "/quotes/roofing-job.webp",
    photoHint: "The roof from the ground, as much of it as you can",
    rateCard:
      "Roof area: a 1-story ~1,500 ft² home ≈ 18–20 squares; 2-story 2,000–2,800 ft² ≈ 20–26 squares; large ≈ 30+ squares (1 square = 100 sq ft). Tear-off and disposal: $110–$150 per square. Underlayment plus ice & water shield: $60–$90 per square. Architectural shingles installed: $330–$400 per square. Ridge vent, flashing and drip edge: $900–$1,400 per roof. Repairs: $350–$1,200 depending on area. Seamless gutters: $9–$13 per linear foot (a typical 2-story home has 130–160 ft). Inspection: free.",
    visit: "a free drone inspection",
    script: {
      services: ["replace", "gutters"],
      answers: { home: "2 story (2,000–2,800 ft²)", age: "20+ years", leaks: "Minor / stains" },
      notes: "Noticed a stain on the upstairs ceiling after the last storm.",
      name: "Robert Chen",
      phone: "(914) 555-0158",
      address: "9 Ridgeview Ct, Mount Kisco",
      estimate: {
        observations: [
          "3-tab asphalt shingles, heavily weathered",
          "Curling and missing shingles in 4+ spots",
          "Moss and granule loss near the eaves",
          "Rusted gutter section along the front",
        ],
        lineItems: [
          { label: "Tear-off & disposal (~24 squares)", low: 2640, high: 3600 },
          { label: "Underlayment + ice & water shield", low: 1440, high: 2160 },
          { label: "Architectural shingles, installed", low: 7920, high: 9600 },
          { label: "Ridge vent, flashing & drip edge", low: 900, high: 1400 },
          { label: "Seamless gutters (~140 ft)", low: 1260, high: 1820 },
        ],
        low: 14160,
        high: 18580,
        assumptions: ["Single layer of old shingles", "No rotted decking (replaced at $95/sheet if found)", "Roof size estimated from home size and photo"],
        crew: "4-person crew · 2 days",
        upsell: "Ceiling stain after a storm: we'll document storm damage in case it's covered by insurance.",
        confidence: "Medium",
      },
    },
    owner: { leadsWeek: 18, quotesSent: 17, pipeline: 212000, closeRate: 29 },
  },

  cleaning: {
    id: "cleaning",
    label: "House cleaning",
    cardTitle: "Fresh Nest Cleaning",
    cardBody: "A messy-kitchen photo becomes a deep-clean price plus a recurring plan.",
    domain: "freshnestcleaning.example",
    brand: {
      business: "Fresh Nest Cleaning",
      short: "Fresh Nest",
      logoMark: "F",
      logoSub: "Home Cleaning",
      nav: ["Services", "Pricing", "Our cleaners", "Reviews"],
      phone: "(914) 555-0124",
      navCta: "Get a price",
      eyebrow: "Insured · Background-checked",
      headline: "Come home to",
      accent: "a fresh nest.",
      subhead: "Deep cleans, move-outs and recurring cleaning by the same friendly team every time. Your price in seconds.",
      primaryCta: "Instant price",
      secondaryCta: "How it works",
      rating: "4.9",
      reviews: "1,020 reviews",
      address: "Serving Westchester",
      hours: "Mon–Sat · 8–6",
      badgeLabel: "Next available",
      badgeValue: "Friday 9:00 AM",
      photo: "/quotes/cleaning-hero.webp",
      serif: false,
      colors: { bg: "#f2f8f8", surface: "#ffffff", ink: "#0f2a2c", muted: "#5a7072", primary: "#0e7490", primaryInk: "#ffffff", accent: "#67e8f9", line: "#d9eaeb" },
      cards: [
        { icon: Sparkles, title: "Deep clean", body: "Top-to-bottom reset, inside appliances optional.", meta: "From $280" },
        { icon: SprayCan, title: "Move in / out", body: "Empty-home cleans that get deposits back." },
        { icon: CalendarHeart, title: "Recurring", body: "Weekly or biweekly with the same team.", meta: "Save 15%" },
      ],
    },
    services: [
      { id: "standard", name: "Standard clean" },
      { id: "deep", name: "Deep clean" },
      { id: "move", name: "Move in / out" },
      { id: "appliances", name: "Inside oven & fridge" },
    ],
    questions: [
      { key: "bedrooms", label: "Bedrooms", options: ["1–2", "3", "4+"] },
      { key: "baths", label: "Bathrooms", options: ["1", "2", "3+"] },
      { key: "frequency", label: "After that", options: ["One-time", "Biweekly", "Weekly"] },
    ],
    samplePhoto: "/quotes/cleaning-job.webp",
    photoHint: "The messiest room, so we can plan time",
    rateCard:
      "Standard clean: 1–2 bed $140–$180, 3 bed $170–$220, 4+ bed $220–$290; add $25 per bathroom beyond 2. Deep clean: about 1.8× standard (3 bed/2 bath $320–$420). Move in/out: about 2× standard. Inside oven $40–$55, inside fridge $35–$50. Heavy kitchen degreasing $50–$90. Pets: add $20–$35 for hair treatment. Recurring after a first deep clean: weekly 20% off standard, biweekly 15% off.",
    visit: "your first clean",
    script: {
      services: ["deep", "appliances"],
      answers: { bedrooms: "3", baths: "2", frequency: "Biweekly" },
      notes: "Two kids and a dog. Kitchen is the worst. We'd love help every other week after.",
      name: "Alicia Gomez",
      phone: "(914) 555-0172",
      address: "77 Willow Way, Ossining",
      estimate: {
        observations: ["Dishes and buildup across sink and counters", "Greasy stovetop and smudged appliances", "Handprints on the fridge, crumbs on the floor", "Toys to tidy (no extra charge)"],
        lineItems: [
          { label: "First-time deep clean (3 bed / 2 bath)", low: 330, high: 410 },
          { label: "Kitchen degrease & appliance exteriors", low: 50, high: 90 },
          { label: "Inside oven + fridge", low: 75, high: 105 },
          { label: "Pet hair treatment", low: 20, high: 35 },
        ],
        low: 475,
        high: 640,
        assumptions: ["2 cleaners for about 4.5 hours", "Supplies and equipment included", "Biweekly visits after: $165–$185 each"],
        crew: "2 cleaners · about 4.5 hours",
        upsell: "Start biweekly and the deep clean is 15% off.",
        confidence: "High",
      },
    },
    owner: { leadsWeek: 47, quotesSent: 45, pipeline: 19800, closeRate: 52 },
  },
};

export const QUOTE_IDS = Object.keys(QUOTE_VERTICALS);

export function money(n: number) {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}
