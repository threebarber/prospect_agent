import { z } from 'zod';

// Enhanced ICP Data with comprehensive intelligence
export const EnhancedICPDataSchema = z.object({
  // Core ICP
  industries: z.string(),
  sizes: z.string(),
  roles: z.string(),
  painPoints: z.string(),
  valueProp: z.string(),

  // Technology Intelligence
  tech: z.string().optional(),
  integrations: z.string().optional(),
  techSignals: z.string().optional(),

  // Firmographic Signals
  funding: z.string().optional(),
  businessModel: z.string().optional(),
  revenue: z.string().optional(),
  geo: z.string().optional(),

  // Behavioral & Timing
  triggers: z.string().optional(),
  salesCycle: z.string().optional(),

  // Disqualifiers
  exclude: z.string().optional(),
  redFlags: z.string().optional(),

  // Competitive Context
  competitors: z.string().optional(),
  differentiation: z.string().optional(),
  winningSegments: z.string().optional(),
});

export type EnhancedICPData = z.infer<typeof EnhancedICPDataSchema>;

// Legacy support
export type ICPData = EnhancedICPData;

// Enhanced Apollo Filters with all advanced options
export const EnhancedApolloFiltersSchema = z.object({
  // Required basic filters
  organization_num_employees_ranges: z.array(z.string()),
  q_organization_keyword_tags: z.array(z.string()),
  organization_locations: z.array(z.string()),

  // Optional advanced filters
  organization_latest_funding_stage_cd: z.array(z.string()).optional(),
  organization_latest_funding_date_range: z.object({
    min: z.string(),
    max: z.string(),
  }).optional(),
  revenue_range: z.array(z.string()).optional(),
  organization_technologies: z.array(z.string()).optional(),
  organization_num_retail_locations: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
  }).optional(),
  publicly_traded_symbol: z.boolean().optional(),
  founded_year_range: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
  }).optional(),
  excluded_keywords: z.array(z.string()).optional(),
});

export type EnhancedApolloFilters = z.infer<typeof EnhancedApolloFiltersSchema>;

// Legacy support
export type ApolloFilters = EnhancedApolloFilters;

export interface ApolloOrganization {
  id: string;
  name: string;
  website_url: string;
  industry: string;
  estimated_num_employees: number;
  organization_revenue_printed?: string;
  city?: string;
  state?: string;
  country?: string;
  linkedin_url?: string;
  phone?: string;
  founded_year?: number;
  keywords?: string[];
  publicly_traded_symbol?: string;
  publicly_traded_exchange?: string;
  logo_url?: string;
  crunchbase_url?: string;
  retail_location_count?: number;
  primary_phone?: {
    number?: string;
    source?: string;
  };
}

// Enhanced Company Score with comprehensive intelligence
export interface EnhancedCompanyScore {
  // Core scoring
  score: number;
  reason: string;

  // Buying signals
  signals: string;

  // Technology analysis
  techMatch: string;
  techGaps: string;

  // Competitive intelligence
  competitor: string;
  switching: string;

  // Growth momentum
  growth: string;

  // Timing assessment
  timing: string;
}

// Legacy support
export type CompanyScore = EnhancedCompanyScore;

export interface QualifiedProspect extends ApolloOrganization {
  // Target company context
  targetCompany: string;
  targetWebsite?: string;
  targetValueProp: string;
  targetPainPoints: string;
  targetBuyerRoles: string;
  targetIdealTech?: string;
  targetIntegrations?: string;

  // Prospect intelligence
  prospectScore: number;
  prospectFitReason: string;
  prospectBuyingSignals: string;
  prospectTechStack?: string;
  prospectTechGaps?: string;
  prospectCompetitorUsage?: string;
  prospectSwitchingLikelihood?: string;
  prospectGrowthTrajectory?: string;
  prospectTiming?: string;

  // Actionable insights
  priorityTier?: string;
  outreachAngle?: string;
}

// Search iteration tracking
export interface SearchIteration {
  iteration: number;
  filters: EnhancedApolloFilters;
  totalResults: number;
  scoredResults: number;
  highScoringCount: number; // score >= 60
  averageScore: number;
  adjustmentReason?: string;
}

// Quality diagnosis for search results
export interface SearchDiagnosis {
  issue: 'quantity' | 'quality' | 'both' | 'none';
  totalResults: number;
  scoredResults: number;
  highScoringCount: number;
  averageScore: number;
  recommendation: string;
  adjustmentStrategy: AdjustmentStrategy;
}

// Filter adjustment strategies
export type AdjustmentStrategy =
  | 'broaden_employee_range'
  | 'relax_funding_stage'
  | 'reduce_tech_requirements'
  | 'expand_keywords'
  | 'reduce_revenue_constraints'
  | 'remove_strictest_filter'
  | 'none';

// Learning heuristics for filter effectiveness
export interface FilterLearning {
  filterType: keyof EnhancedApolloFilters;
  effectivenessScore: number; // 0-100
  notes: string;
}
