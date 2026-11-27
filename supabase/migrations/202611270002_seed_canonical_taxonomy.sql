-- ============================================================================
-- Migration 0002: Seed 12 Canonical Parent Categories & Subcategories
-- (Pure taxonomy only — zero fake tool listings)
-- ============================================================================

INSERT INTO public.categories (slug, name, description, icon_name, sort_order) VALUES
  ('writing-content', 'Writing & Content', 'Drafting, technical documentation, editing, localization, and structured copy workflows.', 'PenTool', 1),
  ('image-design', 'Image & Design', 'UI prototyping, vector generation, background removal, and visual asset workflows.', 'Image', 2),
  ('video-animation', 'Video & Animation', 'Video editing, captioning, repurposing, and timeline production pipelines.', 'Video', 3),
  ('audio-voice', 'Audio & Voice', 'Speech-to-text transcription, noise removal, podcast mastering, and voice synthesis.', 'Mic', 4),
  ('coding-mcp', 'Coding, DevTools & MCP', 'IDE copilots, autonomous coding agents, Model Context Protocol servers, and SQL/testing utilities.', 'Code2', 5),
  ('productivity-knowledge', 'Productivity & Knowledge', 'Personal knowledge management, meeting notes, spreadsheets, and inbox triage.', 'Layers', 6),
  ('automation-agents', 'Automation & AI Agents', 'Multi-step workflow orchestrators, browser automation, and webhook-driven agents.', 'Workflow', 7),
  ('marketing-seo-sales', 'Marketing, SEO & Sales', 'Search optimization, outbound personalization, CRM enrichment, and campaign analytics.', 'TrendingUp', 8),
  ('research-data', 'Research, Data & Analytics', 'Citation-backed literature search, PDF synthesis, BI copilots, and dataset exploration.', 'Database', 9),
  ('customer-support-ops', 'Customer Support & Ops', 'Helpdesk triage, verified knowledge-base bots, routing, and internal IT service desks.', 'Headphones', 10),
  ('open-source-local', 'Open-Source & Local AI', 'Self-hosted interfaces, local model runners, quantization utilities, and private inference stacks.', 'Cpu', 11),
  ('specialized-verticals', 'Specialized Verticals', 'Domain-specific AI software for Legal, Finance, Healthcare, and Education.', 'Briefcase', 12)
ON CONFLICT (slug) DO NOTHING;

-- Curated Subcategories
INSERT INTO public.categories (parent_id, slug, name, description, sort_order)
SELECT p.id, v.slug, v.name, v.description, v.sort_order
FROM (VALUES
  ('writing-content', 'technical-docs', 'Technical Documentation', 'API docs, runbooks, and engineering writing.', 1),
  ('writing-content', 'editing-clarity', 'Editing & Clarity', 'Proofreading, tone control, and style checks.', 2),
  ('writing-content', 'localization', 'Translation & Localization', 'Multi-language software and content localization.', 3),
  ('image-design', 'ui-prototyping', 'UI & Product Design', 'Wireframing, design systems, and layout tools.', 1),
  ('image-design', 'image-editing', 'Image Editing', 'Inpainting, upscaling, and background removal.', 2),
  ('image-design', 'brand-assets', 'Brand & Vector Assets', 'Logos, icons, and marketing visuals.', 3),
  ('video-animation', 'video-editing', 'Video Editing', 'Cut detection, timeline editing, and cleanup.', 1),
  ('video-animation', 'captioning-dubbing', 'Captions & Dubbing', 'Subtitles, voice sync, and translation.', 2),
  ('video-animation', 'short-clips', 'Repurposing & Clips', 'Long-form to short-form clip extraction.', 3),
  ('audio-voice', 'transcription', 'Transcription', 'Speaker-labeled meeting and interview transcripts.', 1),
  ('audio-voice', 'noise-removal', 'Audio Cleanup', 'Echo cancellation and studio voice enhancement.', 2),
  ('audio-voice', 'voice-synthesis', 'Voice Synthesis', 'Text-to-speech and narration pipelines.', 3),
  ('coding-mcp', 'mcp-servers', 'MCP Servers', 'Model Context Protocol connectors and tool servers.', 1),
  ('coding-mcp', 'coding-agents', 'Coding Agents', 'Repository-aware multi-file engineering assistants.', 2),
  ('coding-mcp', 'testing-qa', 'Testing & Security', 'Automated test generation, review, and static analysis.', 3),
  ('productivity-knowledge', 'meeting-notes', 'Meeting Assistants', 'Action items, summaries, and CRM sync.', 1),
  ('productivity-knowledge', 'knowledge-bases', 'Knowledge Bases', 'Private wiki Q&A and semantic search.', 2),
  ('productivity-knowledge', 'spreadsheets-docs', 'Spreadsheets & Office', 'Formula generation and document automation.', 3),
  ('automation-agents', 'workflow-builders', 'Workflow Builders', 'Visual triggers, integrations, and agent pipelines.', 1),
  ('automation-agents', 'browser-agents', 'Browser Agents', 'Web task execution and structured extraction.', 2),
  ('automation-agents', 'orchestration', 'Agent Frameworks', 'Developer SDKs and durable execution runtimes.', 3),
  ('marketing-seo-sales', 'seo-geo', 'SEO & GEO', 'Keyword intelligence, technical audits, and AEO tracking.', 1),
  ('marketing-seo-sales', 'sales-outreach', 'Sales & CRM', 'Account research, call coaching, and pipeline ops.', 2),
  ('marketing-seo-sales', 'social-growth', 'Distribution & Growth', 'Content scheduling and conversion analytics.', 3),
  ('research-data', 'citation-search', 'Citation Search', 'Academic and verifiable source-backed synthesis.', 1),
  ('research-data', 'bi-analytics', 'BI & SQL Copilots', 'Natural-language querying over warehouse data.', 2),
  ('research-data', 'pdf-synthesis', 'Document Synthesis', 'Long-document extraction with page citations.', 3),
  ('customer-support-ops', 'support-agents', 'Support Copilots', 'Ticket drafting and grounded help-center answers.', 1),
  ('customer-support-ops', 'voice-support', 'Voice & Routing', 'Inbound call triage and escalation workflows.', 2),
  ('open-source-local', 'local-runners', 'Local Inference Runners', 'Run open-weight models offline on local GPUs/Macs.', 1),
  ('open-source-local', 'self-hosted-ui', 'Self-Hosted Interfaces', 'Private team chat and RAG workspaces.', 2),
  ('open-source-local', 'eval-benchmarks', 'Evals & Hardware Tools', 'VRAM calculators and open benchmark suites.', 3),
  ('specialized-verticals', 'legal-compliance', 'Legal & Compliance', 'Contract review and policy workflows.', 1),
  ('specialized-verticals', 'finance-ops', 'Finance & Accounting', 'Reconciliation, forecasting, and audit prep.', 2),
  ('specialized-verticals', 'education-learning', 'Education & Study', 'Tutoring, curriculum, and research aids.', 3)
) AS v(parent_slug, slug, name, description, sort_order)
JOIN public.categories p ON p.slug = v.parent_slug
ON CONFLICT (slug) DO NOTHING;
