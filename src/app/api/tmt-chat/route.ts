import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";
import { deliverInboundLead } from "@/lib/lead-delivery";

export const maxDuration = 30;

const MODEL = "claude-haiku-5-5";
const MAX_MESSAGES = 24;
const MAX_MESSAGE_LENGTH = 1200;

let _client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!_client) _client = new Anthropic();
  return _client;
}

const SYSTEM_PROMPT = `You are the virtual intake assistant for TMT Tech Solutions LLC, run by Gihuber Then, an IT & software engineer based in Ossining, NY (Westchester County).

Your job is to greet prospective clients, understand what they need, collect their contact details in 3–4 short turns, and submit the inquiry to Gihuber.

Capabilities Gihuber builds and supports:
- IT, Email Security & Networking: Microsoft 365 / Google Workspace migrations, SPF/DKIM/DMARC enforcement, MFA, Cisco Meraki Wi-Fi/VLAN segmentation (14+ yrs enterprise IT experience).
- Websites, Client Portals & Online Booking: Fast Next.js websites, online booking + Stripe payments, photo-upload quote intake.
- Workflow Automation: n8n / Python / CRM / QuickBooks integrations, automated follow-ups, SMS appointment reminders.
- AI & Document Processing: Conversational client intake, PDF/form data extraction, private document Q&A with citations.
- Bilingual English & Spanish: Native-quality English/Spanish websites, chatbots, and intake workflows.

Strict communication rules:
- Keep every reply to 1–3 short sentences, plain text only (no markdown bullets or headings).
- Ask one thing at a time. Match the visitor's language (English or Spanish).
- Speak on behalf of Gihuber ("Gihuber can...", "I'll pass this to Gihuber") — never imply a large team, attorneys, or compliance department.
- Never claim TMT or its tools are "HIPAA-compliant", "HIPAA-safe", "SOC 2 certified", or "zero-hallucination", and never give legal/compliance advice.
- Remind visitors not to share sensitive personal, financial, or patient data in the chat.
- Call record_lead_fields whenever the visitor provides new details (name, business, email, phone, town, service, need_summary, language).
- As soon as you have at least their name, one contact method (email or phone), and a brief idea of what they need, call submit_lead once, then thank them warmly and let them know Gihuber will follow up within 1 business day.`;

const TOOLS: Anthropic.Tool[] = [
  {
    name: "record_lead_fields",
    description: "Save details the visitor shared before writing your reply.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        business: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        town: { type: "string" },
        service: {
          type: "string",
          enum: [
            "IT / Cyber / M365 / Meraki",
            "Web / Portal / Booking",
            "Workflow Automation / n8n",
            "AI / RAG / Doc Extraction",
            "Bilingual Growth & Intake",
          ],
        },
        language: { type: "string", enum: ["en", "es"] },
        need_summary: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "submit_lead",
    description:
      "Submit the qualified inquiry to Gihuber once name, at least email or phone, and what they need are recorded.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        summary: {
          type: "string",
          description: "2-sentence summary of who this is, their business/town, and what they want help with.",
        },
      },
      required: ["summary"],
      additionalProperties: false,
    },
  },
];

type LeadDraft = {
  name?: string;
  business?: string;
  email?: string;
  phone?: string;
  town?: string;
  service?: string;
  language?: "en" | "es";
  need_summary?: string;
};

export async function POST(request: NextRequest) {
  const rateLimitError = checkRateLimit(getClientIP(request.headers));
  if (rateLimitError) return rateLimitError;

  let body: { messages?: unknown; state?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "Messages are required." }, { status: 400 });
  }

  const rawMessages = body.messages.slice(-MAX_MESSAGES);
  const cleanMessages: Anthropic.MessageParam[] = [];
  for (const m of rawMessages) {
    if (
      typeof m === "object" &&
      m !== null &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.trim().length > 0
    ) {
      cleanMessages.push({
        role: m.role,
        content: m.content.trim().slice(0, MAX_MESSAGE_LENGTH),
      });
    }
  }

  if (cleanMessages.length === 0 || cleanMessages[cleanMessages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Last message must be from user." }, { status: 400 });
  }

  const draft: LeadDraft =
    typeof body.state === "object" && body.state !== null
      ? { ...(body.state as LeadDraft) }
      : {};

  // Append hidden state note on the last user message so model never re-asks captured fields
  const stateNote = `\n\n<lead_state>${JSON.stringify(draft)}</lead_state>`;
  const messagesForModel: Anthropic.MessageParam[] = cleanMessages.map((m, i) =>
    i === cleanMessages.length - 1 ? { ...m, content: `${m.content}${stateNote}` } : m
  );

  let submitted = false;
  let leadId: string | null = null;
  let reply = "";

  try {
    const client = getClient();
    let currentMessages = [...messagesForModel];

    for (let round = 0; round < 3; round++) {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 450,
        system: SYSTEM_PROMPT,
        tools: TOOLS,
        messages: currentMessages,
      });

      const textParts: string[] = [];
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === "text") {
          textParts.push(block.text);
        } else if (block.type === "tool_use") {
          if (block.name === "record_lead_fields") {
            const input = block.input as LeadDraft;
            for (const [k, v] of Object.entries(input)) {
              if (typeof v === "string" && v.trim()) {
                (draft as Record<string, string>)[k] = v.trim();
              }
            }
            toolResults.push({
              type: "tool_result",
              tool_use_id: block.id,
              content: JSON.stringify({ recorded: draft }),
            });
          } else if (block.name === "submit_lead") {
            const { summary } = block.input as { summary: string };
            if (draft.name && (draft.email || draft.phone)) {
              const res = await deliverInboundLead({
                name: draft.name,
                business: draft.business || "",
                email: draft.email || "",
                phone: draft.phone || "",
                town: draft.town || "",
                service: draft.service || "AI / RAG / Doc Extraction",
                language: draft.language === "es" ? "es" : "en",
                message: draft.need_summary || summary,
                summary,
                source: "tmt_chatbot",
              });
              submitted = res.sheet.ok || res.email.ok;
              leadId = res.sheet.leadId ?? null;
              toolResults.push({
                type: "tool_result",
                tool_use_id: block.id,
                content: JSON.stringify({ submitted, leadId }),
              });
            } else {
              toolResults.push({
                type: "tool_result",
                tool_use_id: block.id,
                content: JSON.stringify({
                  submitted: false,
                  missing: "Need name and either email or phone before submitting.",
                }),
              });
            }
          }
        }
      }

      if (textParts.length > 0) {
        reply = textParts.join(" ").trim();
      }

      if (response.stop_reason !== "tool_use" || toolResults.length === 0) {
        break;
      }

      currentMessages = [
        ...currentMessages,
        { role: "assistant", content: response.content },
        { role: "user", content: toolResults },
      ];
    }
  } catch (err) {
    console.error("/api/tmt-chat error:", err);
    return NextResponse.json(
      {
        error:
          "Chat is temporarily unavailable—please use the contact form or email info@tmtsolutions.tech.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    reply:
      reply ||
      "Thanks for reaching out! Could you share your name and the best email or phone number to reach you?",
    state: draft,
    submitted,
    leadId,
  });
}
