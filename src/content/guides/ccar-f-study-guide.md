---
meta_title: "CCAR-F Study Guide (Unofficial, Updated Dec 2026)"
meta_description: "Unofficial CCAR-F study guide: 60 questions, 120 minutes, a 720 passing score, five domain weights, the 4-of-6 scenario format, and a 21-day plan. Not affiliated with Anthropic."
canonical: "https://www.tmtsolutions.tech/guides/ccar-f-study-guide"
last_updated: "2026-12-03"
---

# CCAR-F Study Guide (Unofficial, Updated Dec 2026)

*Unofficial study guide from TMT Tech Solutions / CertForge Labs. Not affiliated with Anthropic. This page does not use live exam questions and does not promise a passing result. Last updated: December 3, 2026 (America/New_York).*

Claude Certified Architect – Foundations (CCAR-F) is a 60-item, 120-minute proctored exam. You get four scenarios drawn at random from a published bank of six, and you need a scaled score of 720 on a scale of 100–1,000 to pass. The list price is $125 USD, and the credential is valid for 12 months. Unlike CCAO-F, CCDV-F, and CCAR-P, CCAR-F is not part of the December 7, 2026 content update.

Download the current official guide from the [Architect – Foundations exam page](https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification) before you schedule. Facts below come from that guide and from official Partner Academy and Pearson VUE pages.

## Who the exam is for

CCAR-F is for people who design and build agentic systems with Claude — configuring Claude Code, designing tools and MCP integrations, and making tradeoffs about orchestration, context, and reliability. There is no formal prerequisite. Certification is open only to people at Claude Partner Network organizations, with a recognized company email, and you must be at least 18. CCAR-F and CCAR-P are separate exams: Foundations does not upgrade to Professional automatically and is not required before you sit Professional.

## Exam format

| Detail | Official figure |
| --- | --- |
| Exam code | CCAR-F |
| Items | 60 multiple-choice and multiple-response items; each item says how many responses to select |
| Structure | 4 scenarios drawn at random from a published bank of 6 |
| Time limit | 120 minutes (plan about 135 minutes of seat time, including check-in) |
| Passing score | Scaled 720 on a scale of 100–1,000 |
| Fee | $125 USD list price (partner-tier discounts apply at Pearson checkout) |
| Validity | 12 months from the date the credential is awarded |
| Delivery | Proctored, online and/or at a Pearson VUE test center |
| Score report | Pass/fail, scaled score, and percent-correct by domain |
| Retakes | 14 days after a first fail, 30 after a second, 90 after a third; up to 4 attempts per exam in a rolling 12 months. Each attempt is the full fee. |

The official exam guide states the passing score as a scaled 720 on a scale of 100–1,000. The [certifications FAQ](https://anthropic-partners.skilljar.com/page/faq-certifications) reports results on that same scale and names 720 as the minimum passing score. Scaled scoring equates forms that may differ slightly in difficulty, and neither source defines 720 as 72% of items correct.

The official guide names all six scenarios, so you can prepare them in advance:

1. Customer Support Resolution Agent
2. Code Generation with Claude Code
3. Multi-Agent Research System
4. Developer Productivity with Claude
5. Claude Code for Continuous Integration
6. Structured Data Extraction

You will not know which four appear on your sitting, so prepare all six. Two people can sit meaningfully different exams.

## Exam domains and weights

Weights are the approximate share of scored items.

| Domain | Weight |
| --- | ---: |
| 1. Agentic Architecture & Orchestration | 27% |
| 2. Tool Design & MCP Integration | 18% |
| 3. Claude Code Configuration & Workflows | 20% |
| 4. Prompt Engineering & Structured Output | 20% |
| 5. Context Management & Reliability | 15% |

Domain 1 is the largest block: agent loops, multi-agent orchestration, guardrails, the Claude Agent SDK, human-in-the-loop handoffs, and recovery after a failed step. If a rule must always hold (money, compliance, escalation), a hook or other deterministic control is usually stronger than a better-worded prompt. Domain 2 covers tool schemas, MCP integration, tool errors, and routing. Domain 3 is Claude Code: configuration precedence, CLAUDE.md, hooks, permissions, slash commands, and CI/CD. Domain 4 covers prompts, structured output, few-shot examples, and validation. Domain 5 covers reliability as context grows: window management, caching, long conversations, and monitoring.

## What changed on December 7, 2026

Nothing in the official December 7 content update applies to CCAR-F. Pearson VUE says Associate – Foundations, Developer – Foundations, and Architect – Professional include updated content from that date, with updated guides published on November 17, 2026. CCAR-F is listed on that page but is not named in the update.

The exam-content figures on this page were checked on December 3, 2026 against the CCAR-F guides linked from Partner Academy. The course text on the [Architect – Foundations exam page](https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification) links Version 1.0, effective July 2026. The [certifications hub](https://anthropic-partners.skilljar.com/page/partner-certifications) links Version 1.1, effective November 2026, and that file's document control describes the change as registration, identification, and support updates. Both files state 60 items, four scenarios drawn from six, a 120-minute limit, a scaled passing score of 720 on a scale of 100–1,000, a $125 USD list price, and the five domain weights below. Download the guide from the exam page or the certifications hub before you schedule, and use the file you get there rather than an older saved PDF.

If you are sitting CCAO-F, CCDV-F, or CCAR-P on or after December 7, 2026, use the official guide labelled effective December 7, 2026 for that exam.

## A 21-day study plan

This is a pacing suggestion, not a guarantee. Anthropic does not require any particular course and does not guarantee that any resource will produce a passing result. Start with the official blueprint and hands-on work in Claude Code, the Agent SDK, and MCP.

**Days 1–2.** Confirm Partner Network eligibility and a company email. Download the official guide and read the format, weights, and all six scenarios. Run Pearson’s system test if you will sit online, and check that your profile name matches your ID.

**Days 3–7 (Domain 1, 27%).** Build or review a small agent loop and a coordinator–subagent setup, including completion signals, context handoff, human takeover, and retries.

**Days 8–10 (Domain 3, 20%).** In a real repo, practice CLAUDE.md scope, a custom slash command or skill, a hook that enforces a rule a prompt cannot, and a simple CI/CD use of Claude Code.

**Days 11–13 (Domain 4, 20%).** Practice prompts with explicit success criteria, few-shot examples, structured output, and a validation or retry step.

**Days 14–16 (Domain 2, 18%).** Design a tight tool schema, return structured tool errors, and connect an MCP server. Decide which tools belong on which agent.

**Days 17–18 (Domain 5, 15%).** Practice context hygiene: what to keep, when to summarize or restart, and how errors should surface across agents.

**Days 19–20.** Sit a 60-question, 120-minute mock if you have one. Review the domain breakdown and your weakest scenarios.

**Day 21.** Re-read the six scenario setups. Confirm ID, appointment, and the 48-hour reschedule rule.

## Common pitfalls

- **Studying only four scenarios.** You will not know which four you get.
- **Fixing the wrong layer.** A prompt, a hook, a coordinator instruction, a tool schema, and a context handoff can all “work.” The better answer often enforces the rule at the right layer.
- **Treating 720 as 72%.** It is a scaled cut score, not a published raw-percentage pass mark.
- **Skipping the eligibility check.** A personal email will not work. Confirm Partner Network access before you buy prep or book a seat.
- **Name mismatches at check-in.** If your Pearson profile name does not match your ID, you may be turned away and forfeit the fee.
- **Hunting for dumps.** Use the official sample items for style. Avoid any site that offers live exam questions.

## Unofficial practice from CertForge

If you want more practice after the official guide and hands-on work, CertForge Labs publishes an unofficial CCAR-F study app: 217 original practice questions, 159 flashcards, and a 60-question timed mock, running offline in a laptop or desktop browser. It is $24 at [payhip.com/b/oJshe](https://payhip.com/b/oJshe). A free 20-question sampler covering all four exams is at [payhip.com/b/tlU8o](https://payhip.com/b/tlU8o). A bundle of all four apps is $69 at [payhip.com/b/6W2jS](https://payhip.com/b/6W2jS).

The questions are original practice items, not live exam questions. CertForge is not affiliated with Anthropic and does not promise a pass.

## FAQ

**How many questions are on the CCAR-F exam?**
60 items, in four scenarios drawn from a bank of six, in 120 minutes.

**What is the CCAR-F passing score?**
A scaled score of 720 on a scale of 100–1,000. That is not officially defined as 72% of items correct.

**How long is the CCAR-F exam?**
The exam is 120 minutes. Partner Academy recommends planning about 135 minutes of seat time to include check-in, instructions, and a short survey.

**What are the CCAR-F domains and weights?**
Agentic Architecture & Orchestration 27%, Tool Design & MCP Integration 18%, Claude Code Configuration & Workflows 20%, Prompt Engineering & Structured Output 20%, and Context Management & Reliability 15%.

**Did CCAR-F change on December 7, 2026?**
No. The official December 7 content update applies to CCAO-F, CCDV-F, and CCAR-P, not to CCAR-F.

**Do I need to work at a Claude Partner Network company to take CCAR-F?**
Yes. Certification is currently for people at Partner Network organizations, and you register with a recognized company email.

**Is CCAR-F required before CCAR-P?**
No. Foundations is recommended preparation, but it is not a formal prerequisite and does not convert into Professional automatically.

**Where should I start studying for CCAR-F?**
Start with the official exam guide, the six published scenarios, and hands-on work in Claude Code, the Agent SDK, and MCP. Use unofficial practice only as a supplement, and ignore exam dumps.

## Official sources

- [Pearson VUE: Claude Certification Program](https://www.pearsonvue.com/us/en/anthropic.html) — December 7 update notice, retakes, delivery
- [Anthropic Partner Academy: certifications FAQ](https://anthropic-partners.skilljar.com/page/faq-certifications) — eligibility, fees, scoring, validity
- [Partner certifications hub](https://anthropic-partners.skilljar.com/page/partner-certifications)
- [CCAR-F exam page](https://anthropic-partners.skilljar.com/claude-certified-architect-foundations-certification) — current official exam guide

## Page metadata and FAQPage JSON-LD

Use the `meta_title` and `meta_description` in the front matter, set `rel="canonical"` to the URL above, and place this in a `<script type="application/ld+json">` tag.

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "How many questions are on the CCAR-F exam?", "acceptedAnswer": {"@type": "Answer", "text": "The Claude Certified Architect – Foundations (CCAR-F) exam has 60 multiple-choice and multiple-response items, organized as four scenarios drawn at random from a published bank of six, with a 120-minute time limit."}},
    {"@type": "Question", "name": "What is the CCAR-F passing score?", "acceptedAnswer": {"@type": "Answer", "text": "The passing score for CCAR-F is a scaled score of 720 on a scale of 100 to 1,000. That cut score is not officially defined as 72 percent of items correct. The exam fee is $125 USD before any partner-tier discount, and the credential is valid for 12 months."}},
    {"@type": "Question", "name": "How long is the CCAR-F exam?", "acceptedAnswer": {"@type": "Answer", "text": "The CCAR-F exam time limit is 120 minutes. Anthropic Partner Academy recommends planning about 135 minutes of total seat time to include check-in, instructions, and a brief post-exam survey."}},
    {"@type": "Question", "name": "What are the CCAR-F exam domains and weights?", "acceptedAnswer": {"@type": "Answer", "text": "CCAR-F has five domains: Agentic Architecture & Orchestration (27%), Tool Design & MCP Integration (18%), Claude Code Configuration & Workflows (20%), Prompt Engineering & Structured Output (20%), and Context Management & Reliability (15%). Weights are the approximate share of scored items."}},
    {"@type": "Question", "name": "Did the CCAR-F exam change on December 7, 2026?", "acceptedAnswer": {"@type": "Answer", "text": "No. Pearson VUE states that the December 7, 2026 content update applies to Associate – Foundations, Developer – Foundations, and Architect – Professional. CCAR-F is not part of that content update."}},
    {"@type": "Question", "name": "Do I need to work at a Claude Partner Network company to take CCAR-F?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Anthropic currently makes Claude certification exams available to people at organizations in the Claude Partner Network. Registration requires a recognized company email address; personal email addresses are not accepted."}},
    {"@type": "Question", "name": "Is CCAR-F required before I can take CCAR-P?", "acceptedAnswer": {"@type": "Answer", "text": "No. Architect – Foundations and Architect – Professional are separate exams. Foundations is recommended preparation for Professional, but it is not a formal prerequisite, and Foundations does not upgrade to Professional automatically."}},
    {"@type": "Question", "name": "Where should I start studying for CCAR-F?", "acceptedAnswer": {"@type": "Answer", "text": "Start with the official CCAR-F exam guide from Anthropic Partner Academy, the six published scenarios, and hands-on practice with Claude Code, the Claude Agent SDK, and MCP. Use unofficial practice resources only as a supplement. Do not use sites that offer real exam questions or dumps."}}
  ]
}
```
