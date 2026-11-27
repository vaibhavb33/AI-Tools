import type { CategoryNode, DeploymentType, PricingModel } from "@/types/directory";

export const PRICING_MODEL_META: Record<
  PricingModel,
  { label: string; shortLabel: string; tone: "verified" | "warning" | "neutral" }
> = {
  free_forever: { label: "Free Forever", shortLabel: "Free Forever", tone: "verified" },
  free_no_card: { label: "Free Tier (No Card)", shortLabel: "Free (No Card)", tone: "verified" },
  open_source_byok: { label: "Open Source / BYOK", shortLabel: "Open Source", tone: "verified" },
  freemium: { label: "Freemium", shortLabel: "Freemium", tone: "neutral" },
  free_trial: { label: "Free Trial", shortLabel: "Free Trial", tone: "warning" },
  paid: { label: "Paid", shortLabel: "Paid", tone: "neutral" },
  contact_sales: { label: "Contact Sales", shortLabel: "Enterprise", tone: "neutral" },
};

export const DEPLOYMENT_LABELS: Record<DeploymentType, string> = {
  web: "Web App",
  api: "API / SDK",
  desktop_mac: "macOS",
  desktop_win: "Windows",
  desktop_linux: "Linux",
  mobile_ios: "iOS",
  mobile_android: "Android",
  browser_extension: "Browser Extension",
  self_hosted: "Self-Hosted",
  local_cli: "Local CLI",
  mcp_server: "MCP Server",
};

/**
 * 12 canonical parent categories defined in Phase 1/2 PRD to prevent tag sprawl.
 */
export const CANONICAL_CATEGORIES: CategoryNode[] = [
  {
    slug: "writing-content",
    name: "Writing & Content",
    description: "Drafting, technical documentation, editing, localization, and structured copy workflows.",
    iconName: "PenTool",
    subcategories: [
      { slug: "technical-docs", name: "Technical Documentation", description: "API docs, runbooks, and engineering writing." },
      { slug: "editing-clarity", name: "Editing & Clarity", description: "Proofreading, tone control, and style checks." },
      { slug: "localization", name: "Translation & Localization", description: "Multi-language software and content localization." },
    ],
  },
  {
    slug: "image-design",
    name: "Image & Design",
    description: "UI prototyping, vector generation, background removal, and visual asset workflows.",
    iconName: "Image",
    subcategories: [
      { slug: "ui-prototyping", name: "UI & Product Design", description: "Wireframing, design systems, and layout tools." },
      { slug: "image-editing", name: "Image Editing", description: "Inpainting, upscaling, and background removal." },
      { slug: "brand-assets", name: "Brand & Vector Assets", description: "Logos, icons, and marketing visuals." },
    ],
  },
  {
    slug: "video-animation",
    name: "Video & Animation",
    description: "Video editing, captioning, repurposing, and timeline production pipelines.",
    iconName: "Video",
    subcategories: [
      { slug: "video-editing", name: "Video Editing", description: "Cut detection, timeline editing, and cleanup." },
      { slug: "captioning-dubbing", name: "Captions & Dubbing", description: "Subtitles, voice sync, and translation." },
      { slug: "short-clips", name: "Repurposing & Clips", description: "Long-form to short-form clip extraction." },
    ],
  },
  {
    slug: "audio-voice",
    name: "Audio & Voice",
    description: "Speech-to-text transcription, noise removal, podcast mastering, and voice synthesis.",
    iconName: "Mic",
    subcategories: [
      { slug: "transcription", name: "Transcription", description: "Speaker-labeled meeting and interview transcripts." },
      { slug: "noise-removal", name: "Audio Cleanup", description: "Echo cancellation and studio voice enhancement." },
      { slug: "voice-synthesis", name: "Voice Synthesis", description: "Text-to-speech and narration pipelines." },
    ],
  },
  {
    slug: "coding-mcp",
    name: "Coding, DevTools & MCP",
    description: "IDE copilots, autonomous coding agents, Model Context Protocol servers, and SQL/testing utilities.",
    iconName: "Code2",
    subcategories: [
      { slug: "mcp-servers", name: "MCP Servers", description: "Model Context Protocol connectors and tool servers." },
      { slug: "coding-agents", name: "Coding Agents", description: "Repository-aware multi-file engineering assistants." },
      { slug: "testing-qa", name: "Testing & Security", description: "Automated test generation, review, and static analysis." },
    ],
  },
  {
    slug: "productivity-knowledge",
    name: "Productivity & Knowledge",
    description: "Personal knowledge management, meeting notes, spreadsheets, and inbox triage.",
    iconName: "Layers",
    subcategories: [
      { slug: "meeting-notes", name: "Meeting Assistants", description: "Action items, summaries, and CRM sync." },
      { slug: "knowledge-bases", name: "Knowledge Bases", description: "Private wiki Q&A and semantic search." },
      { slug: "spreadsheets-docs", name: "Spreadsheets & Office", description: "Formula generation and document automation." },
    ],
  },
  {
    slug: "automation-agents",
    name: "Automation & AI Agents",
    description: "Multi-step workflow orchestrators, browser automation, and webhook-driven agents.",
    iconName: "Workflow",
    subcategories: [
      { slug: "workflow-builders", name: "Workflow Builders", description: "Visual triggers, integrations, and agent pipelines." },
      { slug: "browser-agents", name: "Browser Agents", description: "Web task execution and structured extraction." },
      { slug: "orchestration", name: "Agent Frameworks", description: "Developer SDKs and durable execution runtimes." },
    ],
  },
  {
    slug: "marketing-seo-sales",
    name: "Marketing, SEO & Sales",
    description: "Search optimization, outbound personalization, CRM enrichment, and campaign analytics.",
    iconName: "TrendingUp",
    subcategories: [
      { slug: "seo-geo", name: "SEO & GEO", description: "Keyword intelligence, technical audits, and AEO tracking." },
      { slug: "sales-outreach", name: "Sales & CRM", description: "Account research, call coaching, and pipeline ops." },
      { slug: "social-growth", name: "Distribution & Growth", description: "Content scheduling and conversion analytics." },
    ],
  },
  {
    slug: "research-data",
    name: "Research, Data & Analytics",
    description: "Citation-backed literature search, PDF synthesis, BI copilots, and dataset exploration.",
    iconName: "Database",
    subcategories: [
      { slug: "citation-search", name: "Citation Search", description: "Academic and verifiable source-backed synthesis." },
      { slug: "bi-analytics", name: "BI & SQL Copilots", description: "Natural-language querying over warehouse data." },
      { slug: "pdf-synthesis", name: "Document Synthesis", description: "Long-document extraction with page citations." },
    ],
  },
  {
    slug: "customer-support-ops",
    name: "Customer Support & Ops",
    description: "Helpdesk triage, verified knowledge-base bots, routing, and internal IT service desks.",
    iconName: "Headphones",
    subcategories: [
      { slug: "support-agents", name: "Support Copilots", description: "Ticket drafting and grounded help-center answers." },
      { slug: "voice-support", name: "Voice & Routing", description: "Inbound call triage and escalation workflows." },
    ],
  },
  {
    slug: "open-source-local",
    name: "Open-Source & Local AI",
    description: "Self-hosted interfaces, local model runners, quantization utilities, and private inference stacks.",
    iconName: "Cpu",
    subcategories: [
      { slug: "local-runners", name: "Local Inference Runners", description: "Run open-weight models offline on local GPUs/Macs." },
      { slug: "self-hosted-ui", name: "Self-Hosted Interfaces", description: "Private team chat and RAG workspaces." },
      { slug: "eval-benchmarks", name: "Evals & Hardware Tools", description: "VRAM calculators and open benchmark suites." },
    ],
  },
  {
    slug: "specialized-verticals",
    name: "Specialized Verticals",
    description: "Domain-specific AI software for Legal, Finance, Healthcare, and Education.",
    iconName: "Briefcase",
    subcategories: [
      { slug: "legal-compliance", name: "Legal & Compliance", description: "Contract review and policy workflows." },
      { slug: "finance-ops", name: "Finance & Accounting", description: "Reconciliation, forecasting, and audit prep." },
      { slug: "education-learning", name: "Education & Study", description: "Tutoring, curriculum, and research aids." },
    ],
  },
];

export function findCategoryBySlug(slug: string): CategoryNode | undefined {
  return CANONICAL_CATEGORIES.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}

export function findSubcategoryBySlug(parentSlug: string, subSlug: string) {
  const parent = findCategoryBySlug(parentSlug);
  if (!parent) return undefined;
  const sub = parent.subcategories.find((s) => s.slug.toLowerCase() === subSlug.toLowerCase());
  return sub ? { parent, sub } : undefined;
}
