import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";
import { deliverInboundLead } from "@/lib/lead-delivery";

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  const rateLimitError = checkRateLimit(getClientIP(request.headers));
  if (rateLimitError) return rateLimitError;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  // Honeypot field — bots fill hidden fields, humans leave them blank
  if (typeof body.website_hp === "string" && body.website_hp.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
  const business = typeof body.business === "string" ? body.business.trim().slice(0, 160) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 160) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 60) : "";
  const town = typeof body.town === "string" ? body.town.trim().slice(0, 120) : "";
  const service = typeof body.service === "string" ? body.service.trim().slice(0, 120) : "AI / Automation";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1500) : "";
  const language = body.language === "es" ? "es" : "en";

  if (!name) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!email && !phone) {
    return NextResponse.json(
      { error: "Please provide an email address or phone number." },
      { status: 400 }
    );
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!message) {
    return NextResponse.json({ error: "Please share a brief note about what you need." }, { status: 400 });
  }

  const delivery = await deliverInboundLead({
    name,
    business,
    email,
    phone,
    town,
    service,
    language,
    message,
    source: "contact_form",
  });

  if (!delivery.sheet.ok && !delivery.email.ok) {
    console.error("Contact delivery failed:", delivery);
    return NextResponse.json(
      {
        error:
          "Message could not be delivered automatically right now. Please email info@tmtsolutions.tech directly.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    leadId: delivery.sheet.leadId ?? null,
    deliveredVia: {
      sheet: delivery.sheet.ok,
      email: delivery.email.ok,
    },
  });
}
