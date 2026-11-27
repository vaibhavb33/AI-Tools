export interface EditorialArticle {
  slug: string;
  title: string;
  category: "Methodology" | "Buyer Guide" | "Architecture";
  readMinutes: number;
  publishedAt: string;
  updatedAt: string;
  author: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

export const EDITORIAL_ARTICLES: EditorialArticle[] = [
  {
    slug: "how-we-verify-free-ai-tools",
    title: "How We Verify 'Free' AI Tools Without Hidden Paywalls",
    category: "Methodology",
    readMinutes: 5,
    publishedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    author: "VeriStack Editorial Standards",
    summary:
      "Why generic 'Free' badges fail users, and the exact verification rubric we enforce against official vendor pricing pages.",
    sections: [
      {
        heading: "The 'Fake Free' Problem Across AI Directories",
        body: "Community feedback across Reddit and Hacker News consistently shows users abandoning directories when tools labeled 'Free' require a credit card upfront or gate every export behind a paywall.",
      },
      {
        heading: "Six Distinct Pricing Honesty Classifications",
        body: "Every listing is classified explicitly as Free Forever, Free Tier (No Card), Open Source / BYOK, Freemium, Free Trial, Paid, or Contact Sales—always linked directly to the vendor's live pricing page URL.",
      },
      {
        heading: "Automated Freshness & Dead-Link Pruning",
        body: "Scheduled link-health and pricing-page checks verify reachability and detect pricing shifts before stale data erodes user trust.",
      },
    ],
  },
  {
    slug: "evaluating-local-vs-cloud-ai-stacks",
    title: "Evaluating Local & Self-Hosted AI Tools vs. Cloud SaaS",
    category: "Buyer Guide",
    readMinutes: 6,
    publishedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    author: "VeriStack Engineering Desk",
    summary:
      "A practical decision framework for choosing between cloud APIs, self-hosted workspaces, and local open-weight runners.",
    sections: [
      {
        heading: "Data Residency & No-Training Guarantees",
        body: "Teams handling source code or regulated customer records should filter specifically for Self-Hosted, Local CLI, or verified No-Data-Training policies.",
      },
      {
        heading: "OpEx Token Costs vs. Local Hardware CapEx",
        body: "High-volume workloads often shift from per-token cloud bills to predictable local GPU or unified-memory hardware setups using open-source licenses.",
      },
    ],
  },
];

export function findArticleBySlug(slug: string): EditorialArticle | undefined {
  return EDITORIAL_ARTICLES.find((a) => a.slug === slug);
}
