---
meta_title: "CCDV-F Study Guide (Unofficial, Updated Dec 2026)"
meta_description: "Unofficial CCDV-F study guide for the Dec 7, 2026 exam: 70 questions (60 scored), eight domain weights, what changed, and a 21-day plan. Not affiliated with Anthropic."
canonical: "https://www.tmtsolutions.tech/guides/ccdv-f-study-guide"
last_updated: "2026-12-03"
---

# CCDV-F Study Guide (Unofficial, Updated Dec 2026)

*Unofficial study guide from TMT Tech Solutions / CertForge Labs. Not affiliated with Anthropic. This page does not use live exam questions and does not promise a passing result. Last updated: December 3, 2026 (America/New_York).*

From December 7, 2026, Claude Certified Developer – Foundations (CCDV-F) is a 70-item, 120-minute proctored exam. Sixty items are scored and 10 are unscored trial items mixed in and not marked, so you should answer all 70. The passing score is a scaled 720 on a scale of 100–1,000. The list price is $125 USD, and the credential is valid for 12 months. The exam still has eight domains, but the weights shifted — Applications and Integration is no longer a third of the exam, and Claude Code and evaluation now carry much more weight.

If you sit on or before December 6, 2026, use the earlier official guide. If you sit on or after December 7, use the official guide labelled Version 1.1, effective December 7, 2026, from the [Developer – Foundations exam page](https://anthropic-partners.skilljar.com/claude-certified-developer-foundations-certification).

## Who the exam is for

CCDV-F is for hands-on developers who build and ship Claude-powered applications, agents, and workflows — typically software, AI/ML, full-stack, backend, or solutions engineers. The official guide focuses on the Messages API and SDKs, the Claude Agent SDK, Claude Code, custom tools and MCP servers, evaluation and debugging, cost and latency, and secure-by-design practice. There is no formal prerequisite.

Certification is currently open only to people at Claude Partner Network organizations, with a recognized company email. You must be at least 18. CCDV-F does count toward Partner Network tier eligibility.

## Exam format (from December 7, 2026)

| Detail | Official figure |
| --- | --- |
| Exam code | CCDV-F |
| Items | 70, of which 60 are scored and 10 are unscored and unidentified |
| Item format | Scenario-based multiple-choice; each item says how many responses to select |
| Time limit | 120 minutes (about 1 minute 43 seconds per item; plan about 135 minutes of seat time) |
| Passing score | Scaled 720 on a scale of 100–1,000 |
| Fee | $125 USD list price (partner-tier discounts apply at Pearson checkout) |
| Validity | 12 months from the date the credential is awarded |
| Delivery | Proctored, online and/or at a Pearson VUE test center |
| Score report | Pass/fail, scaled score, and percent-correct by domain |
| Retakes | 14 / 30 / 90 days after successive fails; up to 4 attempts per exam in a rolling 12 months; full fee each time |

The official exam guide states the passing score as a scaled 720 on a scale of 100–1,000. The [certifications FAQ](https://anthropic-partners.skilljar.com/page/faq-certifications) reports results on that same scale and names 720 as the minimum passing score. Scaled scoring equates forms that may differ slightly in difficulty, and neither source defines 720 as 72% of items correct. Answer all 70 items; unscored items are not flagged.

## Exam domains and weights (effective December 7, 2026)

Weights are the approximate share of scored items.

| Domain | Weight |
| --- | ---: |
| 1. Agents and Workflows | 17% |
| 2. Applications and Integration | 20% |
| 3. Claude Code | 8% |
| 4. Eval, Testing, and Debugging | 10% |
| 5. Model Selection and Optimization | 12% |
| 6. Prompt and Context Engineering | 15% |
| 7. Security and Safety | 8% |
| 8. Tools and MCP | 10% |

Domain 1 is workflow versus agent architectures and Agent SDK agents, harnesses, and hooks. Domain 2 is Messages API and SDK integration: tools, streaming, structured output, caching, batching, and error handling. Domain 3 is Claude Code: configuration precedence, permissions, Skills, plugins, hooks, and subagents. Domain 4 is evaluations (including LLM-as-judge and golden sets) and diagnosing failures from traces. Domain 5 is model-tier and thinking options, plus cost and latency. Domain 6 is prompt and context control, including grounding in supplied documents. Domain 7 is prompt-injection defense, deterministic guardrails, least privilege, and credential handling. Domain 8 is custom tools and MCP, and choosing among built-in tools, custom tools, Skills, and MCP.

## What changed on December 7, 2026

Pearson VUE says Developer – Foundations includes updated content from December 7, 2026, and that updated guides would be available on November 17, 2026. Checked on December 3, 2026, Partner Academy posts two guides for this exam, and both are numbered Version 1.1. The file for exams on or after December 7 is labelled effective December 7, 2026. The file for exams through December 6 is labelled effective November 2026. That November file's document control describes the change from Version 1.0 as registration, identification, and support updates, and its item count and domain weights match Version 1.0 (July 2026). Use the effective date on the cover, not the version number alone. Download the guide that matches your exam date from the [Developer – Foundations exam page](https://anthropic-partners.skilljar.com/claude-certified-developer-foundations-certification) or the [certifications hub](https://anthropic-partners.skilljar.com/page/partner-certifications).

Compared with Version 1.0, effective July 2026 (the same item count and domain weights are in the November 2026 guide for exams through December 6):

- Item count moved from 53 to 70 (60 scored, 10 unscored). Time stayed at 120 minutes, so average time per item dropped.
- Items are described as scenario-based multiple-choice; each item still says how many to select.
- The eight domain names stayed the same, but the weights changed. On the earlier official blueprint, Applications and Integration was about 33%, Claude Code about 3%, and evaluation about 3% (skill-level totals from the official v1.0 guide). Those are now 20%, 8%, and 10%. Prompt and context engineering also rose, to 15%. Earlier approximate totals: Agents and Workflows 14.7%, Model Selection and Optimization 16.8%, Prompt and Context Engineering 11.0%, Security and Safety 8.1%, and Tools and MCPs 10.6%.

The $125 fee, 720 passing score, and 12-month validity stayed the same.

## A 21-day study plan

This is a pacing suggestion, not a guarantee. Anthropic does not guarantee that any resource will produce a passing result.

**Days 1–2.** Confirm Partner Network eligibility. Download the official guide that matches your exam date. Read the eight-domain blueprint and official sample items for style only. Check your ID name and, if you will sit online, run Pearson’s system test.

**Days 3–6 (Domains 2 and 1, 20% and 17%).** Practice a Messages API integration with tools, streaming, and error handling. Build a small Agent SDK agent and a hook that enforces an action a prompt alone cannot. Be able to explain when a workflow is enough and when you need an agent.

**Days 7–9 (Domain 6, 15%, and Domain 5, 12%).** Practice grounding answers in supplied documents, structured output, and stopping context drift. Compare model or thinking choices against quality, latency, and cost, including caching or batching.

**Days 10–12 (Domains 4, 3, and 8).** Write a small evaluation or golden-set check and read a trace to locate a failure. Use Claude Code in a real repo (CLAUDE.md, permissions, a Skill or hook). Implement a simple custom tool or MCP server and justify that choice over a Skill or built-in tool.

**Days 13–15 (Domain 7, 8%).** Practice layered defenses against prompt injection, least-privilege tool access, and correct secret handling. Do not rely on a prompt-only policy for destructive actions.

**Days 16–20.** Mixed, timed practice across every domain — do not skip Claude Code or evaluation because they used to be small — then a 70-question, 120-minute mock if you have one (or a 35-question half mock) and a domain review.

**Day 21.** Light review of security and configuration pitfalls. Confirm appointment logistics and the 48-hour reschedule rule.

## Common pitfalls

- **Studying the wrong edition.** December 7 or later means the 70-item, reweighted official guide.
- **Treating the exam like the old 53-item paper.** You have less time per item, and Claude Code plus evaluation are no longer tiny domains.
- **Leaving items blank.** Unscored items are mixed in and not marked.
- **Over-investing only in API integration.** It is still the largest domain at 20%, but it is no longer a third of the exam.
- **Prompt-only security.** The official blueprint emphasizes layered, deterministic guardrails and least privilege.
- **Treating 720 as 72%.** It is a scaled cut score.
- **Hunting for dumps.** Use official sample items for style only.

## Unofficial practice from CertForge

If you want more practice after the official guide and hands-on work, CertForge Labs publishes an unofficial CCDV-F study app: 229 original practice questions, 162 flashcards, a 70-question, 120-minute mock, and a 35-question half mock, aligned to official guide v1.1 effective December 7. It runs offline in a laptop or desktop browser and is $24 at [payhip.com/b/Rz3VK](https://payhip.com/b/Rz3VK). A free 20-question sampler covering all four exams is at [payhip.com/b/tlU8o](https://payhip.com/b/tlU8o). A bundle of all four apps is $69 at [payhip.com/b/6W2jS](https://payhip.com/b/6W2jS).

The questions are original practice items, not live exam questions. CertForge is not affiliated with Anthropic and does not promise a pass.

## FAQ

**How many questions are on CCDV-F after December 7, 2026?**
70 items in 120 minutes: 60 scored and 10 unscored and unidentified. Answer all 70.

**What is the CCDV-F passing score and fee?**
A scaled 720 on a 100–1,000 scale, at a $125 USD list price, valid for 12 months. 720 is not officially 72% correct.

**What are the CCDV-F domains now?**
The eight official domains and weights are in the table above, including Applications and Integration at 20%, Agents and Workflows at 17%, and Claude Code at 8%.

**What changed on CCDV-F on December 7, 2026?**
The exam moved from 53 items to 70 (60 scored). The eight domain names stayed; the weights shifted, especially a smaller Applications and Integration share and larger Claude Code and evaluation shares.

**Is CCDV-F only about the Claude API?**
No. The official blueprint also covers agents and workflows, Claude Code, evaluation, model selection, prompting and context, security, and tools or MCP.

**Do I need to work at a partner company to take CCDV-F?**
Yes. You need a recognized company email at a Claude Partner Network organization.

**Does CCDV-F count toward partner tier eligibility?**
Yes. Officially, the Developer and Architect exams count; Associate does not.

**Where can I find unofficial CCDV-F practice questions?**
Use the official guide first. An unofficial offline practice app and a free 20-question sampler are linked in the CertForge section above. Avoid dumps of live exam questions.

## Official sources

- [Pearson VUE: Claude Certification Program](https://www.pearsonvue.com/us/en/anthropic.html)
- [Anthropic Partner Academy: certifications FAQ](https://anthropic-partners.skilljar.com/page/faq-certifications)
- [Partner certifications hub](https://anthropic-partners.skilljar.com/page/partner-certifications)
- [CCDV-F exam page](https://anthropic-partners.skilljar.com/claude-certified-developer-foundations-certification)
- Official exam guide, Version 1.1, effective December 7, 2026, exam code CCDV-F (download from Partner Academy)

## Page metadata and FAQPage JSON-LD

Use the `meta_title` and `meta_description` in the front matter, set `rel="canonical"` to the URL above, and place this in a `<script type="application/ld+json">` tag.

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "How many questions are on CCDV-F after December 7, 2026?", "acceptedAnswer": {"@type": "Answer", "text": "From December 7, 2026, the Claude Certified Developer – Foundations (CCDV-F) exam has 70 items in 120 minutes. Sixty items are scored and 10 are unscored trial items that are not identified, so candidates should answer all 70."}},
    {"@type": "Question", "name": "What is the CCDV-F passing score and fee?", "acceptedAnswer": {"@type": "Answer", "text": "The passing score is a scaled 720 on a scale of 100 to 1,000. The list price is $125 USD before any partner-tier discount, and the credential is valid for 12 months. A scaled 720 is not officially defined as 72 percent of items correct."}},
    {"@type": "Question", "name": "What are the CCDV-F exam domains now?", "acceptedAnswer": {"@type": "Answer", "text": "The official guide effective December 7, 2026 keeps eight domains: Agents and Workflows (17%), Applications and Integration (20%), Claude Code (8%), Eval, Testing, and Debugging (10%), Model Selection and Optimization (12%), Prompt and Context Engineering (15%), Security and Safety (8%), and Tools and MCP (10%)."}},
    {"@type": "Question", "name": "What changed on the CCDV-F exam on December 7, 2026?", "acceptedAnswer": {"@type": "Answer", "text": "CCDV-F moved from 53 items to 70 items (60 scored and 10 unscored) in the same 120 minutes. The eight domain names stayed the same, but the weights changed. Applications and Integration fell from about 33% to 20%, Claude Code rose from about 3% to 8%, and evaluation rose from about 3% to 10%."}},
    {"@type": "Question", "name": "Is CCDV-F only about the Claude API?", "acceptedAnswer": {"@type": "Answer", "text": "No. The official blueprint also covers agents and workflows, Claude Code, evaluation and debugging, model selection and optimization, prompt and context engineering, security and safety, and tools and MCP."}},
    {"@type": "Question", "name": "Do I need to work at a Claude Partner Network company to take CCDV-F?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Certification is currently available to people at organizations in the Claude Partner Network, and registration requires a recognized company email address."}},
    {"@type": "Question", "name": "Does CCDV-F count toward Claude Partner Network tier eligibility?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Anthropic Partner Academy states that Claude Certified Developer – Foundations counts toward Claude Partner Network tier eligibility. Associate does not."}},
    {"@type": "Question", "name": "Where can I find unofficial CCDV-F practice questions?", "acceptedAnswer": {"@type": "Answer", "text": "Start with the official exam guide and official sample items. CertForge Labs publishes an unofficial offline CCDV-F study app and a free 20-question sampler as optional supplements. Avoid any site that offers live exam questions or dumps. CertForge is not affiliated with Anthropic and does not promise a pass."}}
  ]
}
```
