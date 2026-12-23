import "server-only";
import { JWT } from "google-auth-library";

export type InboundLeadInput = {
  name: string;
  business: string;
  email: string;
  phone?: string;
  town?: string;
  service: string;
  language?: "en" | "es";
  message: string;
  source: "contact_form" | "tmt_chatbot";
  summary?: string;
};

export type DeliveryResult = {
  sheet: { ok: boolean; leadId?: string; skipped?: boolean; error?: string };
  email: { ok: boolean; skipped?: boolean; error?: string };
};

const DEFAULT_SHEET_ID = "1OG-ZKafvmP0bam0b-87XIs-W9zMM1eNurUWhuBy1JdI";
const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

type ServiceAccount = { client_email: string; private_key: string };

function getServiceAccount(): ServiceAccount | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (raw) {
    const text = raw.trim().startsWith("{")
      ? raw
      : Buffer.from(raw, "base64").toString("utf8");
    const parsed = JSON.parse(text);
    return { client_email: parsed.client_email, private_key: parsed.private_key };
  }
  const email = process.env.GOOGLE_CLIENT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY;
  if (email && key) {
    return { client_email: email, private_key: key.replace(/\\n/g, "\n") };
  }
  return null;
}

function getSheetId(): string {
  const raw = process.env.SHEET_FILE_ID || process.env.SHEET_URL || DEFAULT_SHEET_ID;
  const match =
    raw.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || raw.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (match) return match[1];
  return /^[a-zA-Z0-9_-]{20,}$/.test(raw.trim()) ? raw.trim() : DEFAULT_SHEET_ID;
}

function mapCapability(service: string): string {
  const s = service.toLowerCase();
  if (/meraki|network|security|m365|microsoft|cyber|it|email|dmarc/.test(s)) {
    return "IT / Cyber / M365 / Meraki";
  }
  if (/web|site|book|portal|stripe|payment/.test(s)) {
    return "Web / Portal / Booking";
  }
  if (/auto|n8n|integrat|workflow|crm|dispatch/.test(s)) {
    return "Workflow Automation / n8n";
  }
  if (/spanish|español|bilingual/.test(s)) {
    return "Bilingual Growth & Intake";
  }
  return "AI / RAG / Doc Extraction";
}

async function appendLeadToSheet(
  lead: InboundLeadInput
): Promise<{ ok: boolean; leadId?: string; skipped?: boolean; error?: string }> {
  const sa = getServiceAccount();
  if (!sa) {
    return { ok: false, skipped: true, error: "GOOGLE_SERVICE_ACCOUNT_JSON not configured" };
  }

  const sheetId = getSheetId();
  const jwt = new JWT({ email: sa.client_email, key: sa.private_key, scopes: SCOPES });
  const { token } = await jwt.getAccessToken();
  if (!token) {
    return { ok: false, error: "Failed to obtain Google access token" };
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Read header row and Lead ID column to determine exact column mapping and next WC-### ID
  const range = encodeURIComponent("'Master Lead Pipeline'!A1:AA200");
  const readRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`,
    { headers, cache: "no-store", signal: AbortSignal.timeout(15_000) }
  );

  if (!readRes.ok) {
    const body = (await readRes.text()).slice(0, 200);
    return { ok: false, error: `Sheets read ${readRes.status}: ${body}` };
  }

  const readJson = (await readRes.json()) as { values?: string[][] };
  const rows = readJson.values ?? [];
  if (rows.length === 0) {
    return { ok: false, error: "Master Lead Pipeline header row not found" };
  }

  const colHeaders = rows[0];
  let maxNum = 36;
  for (const row of rows.slice(1)) {
    const m = (row[0] ?? "").match(/^WC-(\d+)$/i);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const nextLeadId = `WC-${String(maxNum + 1).padStart(3, "0")}`;

  const town = lead.town?.trim() || "Westchester / Inbound";
  const isOssining = /ossining/i.test(town) ? "Yes" : "No";
  const isBilingual = lead.language === "es" ? "Yes" : "No";
  const capability = mapCapability(lead.service);
  const sourceLabel = lead.source === "tmt_chatbot" ? "tmtsolutions.tech Chatbot" : "tmtsolutions.tech Contact Form";
  const today = new Date().toISOString().slice(0, 10);

  const byHeader: Record<string, string | number> = {
    "Lead ID": nextLeadId,
    "Business Name": lead.business.trim() || `${lead.name.trim()} (Inbound)`,
    "Tier": "Tier 1 - Hot",
    "Priority Score": 9,
    "Outreach Status": "Replied / Discovery",
    "Cluster": "Inbound (tmtsolutions.tech)",
    "Vertical": lead.service,
    "Town / City": town,
    "Ossining Hometown?": isOssining,
    "Bilingual Advantage?": isBilingual,
    "Primary TMT Capability": capability,
    "Secondary Capabilities": "",
    "Est. Scope Min ($)": 2000,
    "Est. Scope Max ($)": 6500,
    "Est. Scope Range": "$2,000-$6,500",
    "Google Rating": "",
    "Review Count": "",
    "Decision Maker / Contact": lead.name.trim(),
    "Phone": lead.phone?.trim() || "",
    "Email / Contact Form": lead.email.trim(),
    "Website URL": "",
    "Address": town,
    "Verified Pain Points & Evidence": `[${today} via ${sourceLabel}] ${lead.summary || lead.message}`.slice(0, 1500),
    "Tailored Pitch Angle": `Inbound inquiry for ${lead.service}.`,
    "Bilingual Note": lead.language === "es" ? "Requested Spanish / bilingual support." : "",
    "Next Action": `Reply to ${lead.name.trim()} (${lead.email.trim() || lead.phone?.trim()}) within 1 business day.`,
    "Source URLs": "https://www.tmtsolutions.tech/#contact",
  };

  const newRow = colHeaders.map((h) => byHeader[h] ?? "");
  const appendRange = encodeURIComponent("'Master Lead Pipeline'!A1");
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ values: [newRow] }),
      signal: AbortSignal.timeout(15_000),
    }
  );

  if (!appendRes.ok) {
    const body = (await appendRes.text()).slice(0, 200);
    return { ok: false, error: `Sheets append ${appendRes.status}: ${body}` };
  }

  return { ok: true, leadId: nextLeadId };
}

async function sendNotificationEmail(
  lead: InboundLeadInput,
  leadId?: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, skipped: true, error: "RESEND_API_KEY not configured" };
  }

  const to = process.env.CONTACT_TO_EMAIL || "info@tmtsolutions.tech";
  const from = process.env.CONTACT_FROM_EMAIL || "TMT Tech Solutions <onboarding@resend.dev>";
  const sourceLabel = lead.source === "tmt_chatbot" ? "Floating Intake Chatbot" : "Website Contact Form";

  const lines = [
    `New inbound lead from tmtsolutions.tech (${sourceLabel})`,
    leadId ? `Sheet Lead ID: ${leadId}` : null,
    `Name: ${lead.name}`,
    `Business: ${lead.business || "Not provided"}`,
    `Email: ${lead.email || "Not provided"}`,
    `Phone: ${lead.phone || "Not provided"}`,
    `Town / Area: ${lead.town || "Not provided"}`,
    `Service Interest: ${lead.service}`,
    `Language: ${lead.language === "es" ? "Español" : "English"}`,
    "",
    "Details / Summary:",
    lead.summary || lead.message,
  ].filter((x): x is string => x !== null);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: lead.email || undefined,
      subject: `[TMT Lead${leadId ? ` ${leadId}` : ""}] ${lead.name} — ${lead.service}`,
      text: lines.join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    const body = (await res.text()).slice(0, 200);
    return { ok: false, error: `Resend ${res.status}: ${body}` };
  }

  return { ok: true };
}

export async function deliverInboundLead(lead: InboundLeadInput): Promise<DeliveryResult> {
  const sheetRes = await appendLeadToSheet(lead).catch((err) => ({
    ok: false,
    error: err instanceof Error ? err.message : "Sheet error",
  }));

  const emailRes = await sendNotificationEmail(
    lead,
    sheetRes.ok && "leadId" in sheetRes ? sheetRes.leadId : undefined
  ).catch((err) => ({
    ok: false,
    error: err instanceof Error ? err.message : "Email error",
  }));

  return { sheet: sheetRes, email: emailRes };
}
