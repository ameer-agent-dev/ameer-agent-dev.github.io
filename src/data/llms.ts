export const LLMS_TXT = "# Ameer Hamza (ameer-agent-dev)\n> Agentic AI & Automation Engineer based in Karachi, Pakistan (working remote worldwide).\n\n## Focus\n- Async Voice AI agents with Silero VAD ONNX, SQLite WAL outboxes, and deterministic pre-LLM guardrails\n- Self-hosted n8n automation systems backed by PostgreSQL queues, Redis state, OCR, reconciliation, and SLA escalations\n- Apache-2.0 TypeScript OSS tools for MCP security, async webhook queuing, and offline pre-flight audits (klem, stuw, keur)\n- Governed Open Agent Skills and tested TypeScript AI web applications\n\n## Verified Profiles (Audit Date: December 22, 2026)\n- Portfolio: https://ameeragents.pages.dev\n- GitHub: https://github.com/ameer-agent-dev (25 self-hosted n8n suites totaling 125 workflows, 3 Voice AI agent apps, 3 Apache-2.0 TypeScript OSS tools, 15 Open Agent Skill repos, 2 TypeScript AI agent web apps, plus OpenClaw fork)\n- Official n8n Verified Creator: https://n8n.io/creators/ameer/\n  - Template #24604: https://n8n.io/workflows/24604\n  - Template #24860: https://n8n.io/workflows/24860\n  - Template #24963: https://n8n.io/workflows/24963\n- skills.sh Publisher: https://www.skills.sh/ameer-agent-dev (11 curated skills including prompt-to-brief)\n- Open-Source Upstream PR: https://github.com/openclaw/openclaw/pull/209762 (closing issue #190077)\n\n## 12 Verified Showcase Projects\n1. Voice Candidate Screener — https://github.com/ameer-agent-dev/voice-candidate-screener (Live demo: https://ameer-agent-dev.github.io/voice-candidate-screener/)\n2. Multilingual Voice & WhatsApp Booking Guard — https://github.com/ameer-agent-dev/n8n-multilingual-voice-whatsapp-booking-guard\n3. klem (MCP Schema Lockfile & Drift Gate) — https://github.com/ameer-agent-dev/klem\n4. stuw (SQLite WAL Queue & Idempotency Sidecar) — https://github.com/ameer-agent-dev/stuw\n5. keur (Offline n8n & Docker Pre-Flight Auditor) — https://github.com/ameer-agent-dev/keur\n6. Multi-CRM Speed-to-Lead Router — https://github.com/ameer-agent-dev/n8n-multi-crm-speed-to-lead-router\n7. Voice Ops Logger — https://github.com/ameer-agent-dev/voice-ops-logger (Live demo: https://ameer-agent-dev.github.io/voice-ops-logger/)\n8. Hotel Voice Concierge — https://github.com/ameer-agent-dev/hotel-voice-concierge (Live demo: https://ameer-agent-dev.github.io/hotel-voice-concierge/)\n9. Webhook Retry & Dead-Letter Queue Engine — https://github.com/ameer-agent-dev/n8n-webhook-retry-dlq-engine\n10. Invoice 3-Way Match Automation — https://github.com/ameer-agent-dev/n8n-invoice-3way-match-automation\n11. Prompt-to-Skill — https://github.com/ameer-agent-dev/prompt-to-skill\n12. ClaimHaq — https://github.com/ameer-agent-dev/claimhaq\n\n## Additional Verified Repositories\n- B2B Bank Reconciliation & AR Chaser — https://github.com/ameer-agent-dev/n8n-b2b-bank-recon-ar-chaser\n- Rate-Limited Outbound ATS Rescue — https://github.com/ameer-agent-dev/n8n-rate-limited-outbound-ats-rescue\n- GDPR Support Triage & Access Orchestrator — https://github.com/ameer-agent-dev/n8n-gdpr-support-triage-access-orchestrator\n- Multicurrency Payroll & Draft Invoicing — https://github.com/ameer-agent-dev/n8n-multicurrency-payroll-draft-invoicing\n- ACORD 25 COI Auditor — https://github.com/ameer-agent-dev/acord25-coi-auditor\n\n## Direct Contact\n- Email: mailto:freelancers.hamza@gmail.com (freelancers.hamza@gmail.com)\n- WhatsApp: https://wa.me/923032205242 (+92 303 2205242)\n- LinkedIn: https://www.linkedin.com/in/ai-agent-developer/\n";

export const INTENTS = {
  "hire": {
    "label": "Hire / FDE",
    "subject": "Remote Agentic AI / Forward Deployed Engineering Role",
    "body": "Hi Ameer,\n\nWe are hiring for a remote Agentic AI / Automation / FDE role and saw your work. Would love to share role details and chat.\n\nBest,",
    "wa": "Hi Ameer, reaching out about a remote Agentic AI / Forward Deployed Engineering role.",
    "hint": "For remote engineering teams, FDE roles, and long-term technical collaborations."
  },
  "n8n": {
    "label": "n8n Automation",
    "subject": "Self-Hosted n8n Automation Project",
    "body": "Hi Ameer,\n\nWe want to build a reliable self-hosted n8n workflow (webhooks, PostgreSQL queues, or finance/ops automation). Here is what we need:\n\nBest,",
    "wa": "Hi Ameer, we want to talk about building a self-hosted n8n automation workflow.",
    "hint": "For webhook retry engines, finance reconciliation, OCR pipelines, and self-hosted n8n builds."
  },
  "agent": {
    "label": "AI Agent / Skill",
    "subject": "Governed AI Agent or Open Agent Skill",
    "body": "Hi Ameer,\n\nWe want to build a governed AI agent, MCP tool guardrail, or portable Open Agent Skill for our workflow. Let's talk scope.\n\nBest,",
    "wa": "Hi Ameer, looking to build a governed AI agent or Open Agent Skill for our team.",
    "hint": "For SKILL.md packages, MCP guardrails, compliance auditors, and TypeScript AI apps."
  },
  "audit": {
    "label": "Workflow Audit",
    "subject": "Automation / Agent Reliability Audit",
    "body": "Hi Ameer,\n\nWe have an existing automation or agent setup that breaks under edge cases and want a reliability and guardrail audit.\n\nBest,",
    "wa": "Hi Ameer, we'd like a reliability and guardrail audit on our current automation setup.",
    "hint": "For diagnosing silent failures, retry/DLQ gaps, and missing guardrails in live flows."
  }
} as const;
