import { Sofa, UtensilsCrossed, Monitor, Trees, Sparkles, Home, Layers, Paintbrush } from "lucide-react";
import type { SiteBrand } from "@/components/demo/BusinessSite";

export type BudgetItem = { label: string; low: number; high: number };

export type StagingPlan = {
  observations: string[];
  makeoverMoves: string[];
  budgetItems: BudgetItem[];
  low: number;
  high: number;
  valueLift: string;
  turnaround: string;
  brokerNote: string;
};

export type StagingVertical = {
  id: string;
  label: string;
  cardTitle: string;
  cardBody: string;
  domain: string;
  town: string;
  listingPrice: string;
  beforePhoto: string;
  afterPhoto: string;
  brand: SiteBrand;
  styles: string[];
  goals: string[];
  script: {
    style: string;
    goal: string;
    notes: string;
    name: string;
    phone: string;
    address: string;
    plan: StagingPlan;
  };
  broker: {
    activeListings: number;
    stagedThisMonth: number;
    avgDaysSaved: number;
    buyerInquiries: number;
  };
};

export const STAGING_VERTICALS: Record<string, StagingVertical> = {
  living: {
    id: "living",
    label: "Vacant Living Room",
    cardTitle: "Hudson Valley Homes",
    cardBody: "Turn an empty Ossining colonial living room into a warm, staged space buyers connect with immediately.",
    domain: "hudsonvalleyhomes.example",
    town: "Ossining, NY",
    listingPrice: "$685,000",
    beforePhoto: "/staging/living-before.webp",
    afterPhoto: "/staging/living-after.webp",
    brand: {
      business: "Hudson Valley Homes",
      short: "Hudson Valley",
      logoMark: "HV",
      logoSub: "Ossining & Rivertowns",
      nav: ["Listings", "3D Staging", "Neighborhoods", "About"],
      phone: "(914) 555-0140",
      navCta: "Book Showing",
      eyebrow: "Ossining, NY · Featured Colonial",
      headline: "See every room's",
      accent: "full potential.",
      subhead: "Local Westchester listings paired with instant AI room staging & renovation previews.",
      primaryCta: "Preview 3D Makeover",
      secondaryCta: "View Floorplan",
      rating: "4.9",
      reviews: "84 reviews",
      address: "18 Croton Ave, Ossining, NY",
      hours: "Daily 9am–7pm",
      badgeLabel: "Listing Price",
      badgeValue: "$685,000",
      photo: "/staging/living-after.webp",
      serif: false,
      colors: { bg: "#fafaf9", surface: "#ffffff", ink: "#1c1917", muted: "#57534e", primary: "#d97706", primaryInk: "#ffffff", accent: "#fef3c7", line: "#e7e5e4" },
      cards: [
        { icon: Sofa, title: "Virtual 3D Staging", body: "Stage vacant rooms in seconds for under 5% of physical staging cost." },
        { icon: Layers, title: "Style Previews", body: "Compare Modern, Transitional, or Coastal layouts on any listing." },
        { icon: Home, title: "Tour Scheduling", body: "Capture qualified buyer & seller leads directly from every preview." },
      ],
    },
    styles: ["Warm Modern", "Transitional", "Coastal Contemporary", "Scandinavian"],
    goals: ["Stage vacant listing", "Pre-listing seller preview", "Buyer visualization"],
    script: {
      style: "Warm Modern",
      goal: "Stage vacant listing",
      notes: "Vacant 1920s colonial living room; want buyers to see scale around the brick fireplace.",
      name: "Elena Morales",
      phone: "(914) 555-0142",
      address: "18 Croton Ave, Ossining, NY",
      plan: {
        observations: [
          "Original oak hardwood floors & brick fireplace provide strong anchor",
          "Abundant natural daylight from dual-aspect colonial windows",
          "Empty 18x14 footprint makes scale hard to judge in MLS photos",
        ],
        makeoverMoves: [
          "Anchor seating with a cream L-sectional facing the brick hearth",
          "Add textured wool rug & walnut coffee table to define conversation zone",
          "Layer warm terracotta accents, fiddle-leaf fig & minimalist framed art",
        ],
        budgetItems: [
          { label: "AI Virtual 3D Staging (4 angles)", low: 150, high: 300 },
          { label: "Optional Physical Accent Rentals", low: 1200, high: 2200 },
        ],
        low: 150,
        high: 300,
        valueLift: "+3–5% perceived buyer appeal · saves $1,800+ vs. full physical staging",
        turnaround: "Instant AI preview · MLS-ready pack in 24 hrs",
        brokerNote: "Buyer requested a private showing after previewing the Warm Modern layout.",
      },
    },
    broker: { activeListings: 14, stagedThisMonth: 9, avgDaysSaved: 18, buyerInquiries: 31 },
  },

  kitchen: {
    id: "kitchen",
    label: "Kitchen Remodel",
    cardTitle: "Soundview Realty Group",
    cardBody: "Help buyers look past 1990s oak cabinets by previewing a bright quartz-island refresh on the spot.",
    domain: "soundviewrealty.example",
    town: "White Plains, NY",
    listingPrice: "$795,000",
    beforePhoto: "/staging/kitchen-before.webp",
    afterPhoto: "/staging/kitchen-after.webp",
    brand: {
      business: "Soundview Realty Group",
      short: "Soundview",
      logoMark: "SR",
      logoSub: "White Plains Brokerage",
      nav: ["Homes", "Remodel Vision", "Sellers", "Contact"],
      phone: "(914) 555-0182",
      navCta: "Schedule Tour",
      eyebrow: "White Plains, NY · Split-Level",
      headline: "Show buyers the",
      accent: "remodel upside.",
      subhead: "Interactive before-and-after kitchen previews with realistic Westchester contractor budgets.",
      primaryCta: "Preview Kitchen Makeover",
      secondaryCta: "See Comps",
      rating: "5.0",
      reviews: "112 reviews",
      address: "42 Gedney Way, White Plains, NY",
      hours: "Mon–Sun 9am–7pm",
      badgeLabel: "Est. Value Lift",
      badgeValue: "+$35K–$50K",
      photo: "/staging/kitchen-after.webp",
      serif: false,
      colors: { bg: "#f8fafc", surface: "#ffffff", ink: "#0f172a", muted: "#475569", primary: "#0284c7", primaryInk: "#ffffff", accent: "#e0f2fe", line: "#e2e8f0" },
      cards: [
        { icon: UtensilsCrossed, title: "Remodel Vision", body: "Preview shaker cabinets, quartz islands, and modern lighting instantly." },
        { icon: Paintbrush, title: "Realistic Budgets", body: "Pair the visual makeover with local Westchester cost ranges." },
        { icon: Sparkles, title: "Seller Consults", body: "Win more listings by showing sellers high-ROI pre-market upgrades." },
      ],
    },
    styles: ["Bright Shaker & Brass", "Warm Modern", "Classic White & Navy", "Organic Minimalist"],
    goals: ["Show remodel upside", "Pre-listing seller preview", "Buyer financing estimate"],
    script: {
      style: "Bright Shaker & Brass",
      goal: "Show remodel upside",
      notes: "Solid layout with peninsula; dated honey oak & fluorescent box light.",
      name: "David Chen",
      phone: "(914) 555-0188",
      address: "42 Gedney Way, White Plains, NY",
      plan: {
        observations: [
          "Good U-shaped plumbing/window footprint avoids costly wall moves",
          "Dated honey-oak doors & fluorescent box light dim the space",
          "Peninsula can convert cleanly into a waterfall seating island",
        ],
        makeoverMoves: [
          "Reface or replace with white shaker uppers & brushed brass hardware",
          "Swap laminate for veined quartz waterfall island + woven counter stools",
          "Replace box fluorescent with recessed LEDs & 3 brass pendant lights",
        ],
        budgetItems: [
          { label: "Cabinet Refacing & Brass Hardware", low: 6500, high: 9500 },
          { label: "Quartz Waterfall Island & Sink", low: 4800, high: 7200 },
          { label: "LED Recessed + Pendant Lighting & Tile", low: 3200, high: 5000 },
        ],
        low: 14500,
        high: 21700,
        valueLift: "+$35,000–$50,000 estimated resale upside in White Plains",
        turnaround: "2–3 week cosmetic refresh · no structural permit needed",
        brokerNote: "Buyer saved remodel estimate & booked second walkthrough with contractor.",
      },
    },
    broker: { activeListings: 22, stagedThisMonth: 12, avgDaysSaved: 14, buyerInquiries: 44 },
  },

  basement: {
    id: "basement",
    label: "Unfinished Basement",
    cardTitle: "Briarcliff Manor Properties",
    cardBody: "Turn bare concrete and exposed joists into a finished WFH office and rec lounge.",
    domain: "briarcliffprops.example",
    town: "Briarcliff Manor, NY",
    listingPrice: "$940,000",
    beforePhoto: "/staging/basement-before.webp",
    afterPhoto: "/staging/basement-after.webp",
    brand: {
      business: "Briarcliff Manor Properties",
      short: "Briarcliff",
      logoMark: "BM",
      logoSub: "Chappaqua & Briarcliff",
      nav: ["Properties", "3D Studio", "Commuters", "Team"],
      phone: "(914) 555-0160",
      navCta: "Private Tour",
      eyebrow: "Briarcliff Manor, NY · Walk-Out Level",
      headline: "Turn bare concrete",
      accent: "into livable value.",
      subhead: "Let NYC commuters see a dedicated home office and family lounge before making an offer.",
      primaryCta: "Visualize Finished Space",
      secondaryCta: "Check Schools",
      rating: "4.9",
      reviews: "67 reviews",
      address: "112 Dalmeny Rd, Briarcliff Manor, NY",
      hours: "Daily 9am–6pm",
      badgeLabel: "Bonus Sq Ft",
      badgeValue: "+750 sq ft",
      photo: "/staging/basement-after.webp",
      serif: true,
      colors: { bg: "#f8fafc", surface: "#ffffff", ink: "#0f172a", muted: "#475569", primary: "#059669", primaryInk: "#ffffff", accent: "#d1fae5", line: "#e2e8f0" },
      cards: [
        { icon: Monitor, title: "WFH Office Nook", body: "Built-in desk & storage tailored for hybrid NYC commuters." },
        { icon: Sofa, title: "Family Rec Lounge", body: "LVP flooring, recessed lighting, and cozy sectional zoning." },
        { icon: Home, title: "Value-Add Clarity", body: "Clear finish-out ranges help buyers justify strong offers." },
      ],
    },
    styles: ["Warm Modern Office + Lounge", "Scandinavian", "Coastal Contemporary", "Transitional"],
    goals: ["Buyer visualization", "Investor / flip scope", "Pre-listing seller preview"],
    script: {
      style: "Warm Modern Office + Lounge",
      goal: "Buyer visualization",
      notes: "Dry walk-out level, ~750 sq ft, needs framing, LVP, and WFH desk nook.",
      name: "Rachel Goldman",
      phone: "(914) 555-0164",
      address: "112 Dalmeny Rd, Briarcliff Manor, NY",
      plan: {
        observations: [
          "High ceiling clearance & dry slab ideal for finished living area",
          "Daylight windows along back wall support legal rec + office zone",
          "Support columns naturally divide lounge area from built-in desk nook",
        ],
        makeoverMoves: [
          "Frame & drywall perimeter with moisture-resistant insulation",
          "Install light-oak luxury vinyl plank (LVP) + recessed LED grid",
          "Build custom oak desk nook with task lighting + sectional media zone",
        ],
        budgetItems: [
          { label: "Framing, Insulation & Drywall (~750 sq ft)", low: 14000, high: 19000 },
          { label: "LVP Flooring & Recessed LED Package", low: 6500, high: 9500 },
          { label: "Built-In Oak Desk & Cabinetry", low: 3500, high: 5500 },
        ],
        low: 24000,
        high: 34000,
        valueLift: "+$45,000–$65,000 appraised livable-space value",
        turnaround: "4–6 week build-out · high ROI for NYC hybrid buyers",
        brokerNote: "Commuter buyer loved the WFH desk layout and scheduled Sunday tour.",
      },
    },
    broker: { activeListings: 11, stagedThisMonth: 7, avgDaysSaved: 21, buyerInquiries: 26 },
  },

  patio: {
    id: "patio",
    label: "Backyard & Patio",
    cardTitle: "Rivertowns Brokerage",
    cardBody: "Transform a weathered concrete slab into a bluestone pergola & fire-pit entertaining space.",
    domain: "rivertownsbrokerage.example",
    town: "Tarrytown, NY",
    listingPrice: "$825,000",
    beforePhoto: "/staging/patio-before.webp",
    afterPhoto: "/staging/patio-after.webp",
    brand: {
      business: "Rivertowns Brokerage",
      short: "Rivertowns",
      logoMark: "RB",
      logoSub: "Tarrytown & Irvington",
      nav: ["Listings", "Outdoor 3D", "Market", "Contact"],
      phone: "(914) 555-0190",
      navCta: "Book Viewing",
      eyebrow: "Tarrytown, NY · Colonial Yard",
      headline: "Unlock backyard",
      accent: "curb appeal fast.",
      subhead: "Show buyers how a plain patio becomes their favorite outdoor living room.",
      primaryCta: "Preview Outdoor Makeover",
      secondaryCta: "Lot Survey",
      rating: "4.8",
      reviews: "59 reviews",
      address: "64 Sheldon Ave, Tarrytown, NY",
      hours: "Daily 9am–7pm",
      badgeLabel: "Listing Price",
      badgeValue: "$825,000",
      photo: "/staging/patio-after.webp",
      serif: false,
      colors: { bg: "#fafaf9", surface: "#ffffff", ink: "#1c1917", muted: "#57534e", primary: "#b45309", primaryInk: "#ffffff", accent: "#fef3c7", line: "#e7e5e4" },
      cards: [
        { icon: Trees, title: "Outdoor Living", body: "Preview bluestone pavers, cedar pergolas, and fire-pit seating." },
        { icon: Sparkles, title: "Golden-Hour Render", body: "Warm string lighting & landscaping elevate listing photos." },
        { icon: Home, title: "Seller & Buyer Leads", body: "Capture homeowners curious about pre-sale ROI." },
      ],
    },
    styles: ["Cedar Pergola & Bluestone", "Modern Minimalist", "Hudson Valley Garden", "Coastal"],
    goals: ["Buyer visualization", "Show remodel upside", "Pre-listing seller preview"],
    script: {
      style: "Cedar Pergola & Bluestone",
      goal: "Buyer visualization",
      notes: "Flat backyard with weathered concrete slab; great afternoon sun.",
      name: "Carlos Mendez",
      phone: "(914) 555-0193",
      address: "64 Sheldon Ave, Tarrytown, NY",
      plan: {
        observations: [
          "Level yard grade behind colonial makes paver expansion straightforward",
          "Weathered concrete slab currently under-sells the generous lot depth",
          "Rear door & window symmetry frames a natural cedar pergola footprint",
        ],
        makeoverMoves: [
          "Overlay irregular Westchester bluestone pavers across expanded patio",
          "Add a 12x14 cedar pergola with warm bistro string lighting",
          "Stage teak lounge seating + stone fire-pit conversation circle",
        ],
        budgetItems: [
          { label: "Bluestone Paver Patio Expansion", low: 7500, high: 11000 },
          { label: "Cedar Pergola & Bistro Lighting", low: 4200, high: 6500 },
          { label: "Fire Pit & Perimeter Plantings", low: 2800, high: 4500 },
        ],
        low: 14500,
        high: 22000,
        valueLift: "+$25,000–$38,000 curb appeal & spring-market buyer pull",
        turnaround: "2–3 week hardscape install",
        brokerNote: "Seller requested pre-listing staging package + bilingual Spanish flyer.",
      },
    },
    broker: { activeListings: 17, stagedThisMonth: 10, avgDaysSaved: 16, buyerInquiries: 38 },
  },
};

export const STAGING_IDS = Object.keys(STAGING_VERTICALS);

export function money(n: number): string {
  return "$" + n.toLocaleString("en-US");
}
