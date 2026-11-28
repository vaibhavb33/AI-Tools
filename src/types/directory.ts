export type PricingModel =
  | "free_forever"
  | "free_no_card"
  | "free_trial"
  | "freemium"
  | "paid"
  | "open_source_byok"
  | "contact_sales";

export type DeploymentType =
  | "web"
  | "api"
  | "desktop_mac"
  | "desktop_win"
  | "desktop_linux"
  | "mobile_ios"
  | "mobile_android"
  | "browser_extension"
  | "self_hosted"
  | "local_cli"
  | "mcp_server";

export type VerificationState = "unverified" | "auto_checked" | "verified";

export type ToolStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "stale_warning"
  | "archived_dead"
  | "rejected";

export interface PricingTier {
  id: string;
  planName: string;
  billingPeriod: "free" | "monthly" | "yearly" | "one_time" | "usage_based" | "custom";
  priceAmount: number | null;
  currency: string;
  limitsSummary: string | null;
  sourceUrl: string;
  verifiedAt: string;
}

export interface ToolSummary {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  websiteUrl: string;
  canonicalDomain: string;
  pricingUrl: string | null;
  logoUrl: string | null;
  categorySlug: string;
  categoryName: string;
  subcategorySlug: string | null;
  subcategoryName: string | null;
  pricingModel: PricingModel;
  startingPriceUsd: number | null;
  freeTierSummary: string | null;
  requiresCardForFree: boolean | null;
  isOpenSource: boolean;
  openSourceLicense: string | null;
  hasApi: boolean;
  mcpCompatible: boolean;
  noTrainingClaim: boolean;
  deployments: DeploymentType[];
  verificationStatus: VerificationState;
  lastVerifiedAt: string | null;
  bookmarksCount: number;
  upvotesCount: number;
  publishedAt: string | null;
  updatedAt: string;
}

export interface ToolDetail extends ToolSummary {
  summary: string;
  limitations: string | null;
  privacyPolicyUrl: string | null;
  docsUrl: string | null;
  repoUrl: string | null;
  requiresSignup: boolean | null;
  pricingTiers: PricingTier[];
  media: Array<{
    id: string;
    mediaType: "screenshot" | "demo_video";
    url: string;
    altText: string;
  }>;
  tags: string[];
}

export interface SubcategoryNode {
  slug: string;
  name: string;
  description: string;
}

export interface CategoryNode {
  slug: string;
  name: string;
  description: string;
  iconName: string;
  subcategories: SubcategoryNode[];
  toolCount?: number;
}

export interface DirectoryQuery {
  q?: string;
  category?: string;
  subcategory?: string;
  pricing?: PricingModel[];
  deployments?: DeploymentType[];
  openSource?: boolean;
  hasApi?: boolean;
  mcpCompatible?: boolean;
  noTraining?: boolean;
  verifiedOnly?: boolean;
  sort?: "relevance" | "trending" | "newest" | "most_saved" | "most_upvoted";
  page?: number;
  limit?: number;
}

export interface DirectoryResult {
  items: ToolSummary[];
  total: number;
  page: number;
  limit: number;
  dataSource: "supabase" | "typesense" | "unconfigured" | "error";
  errorMessage?: string;
}
