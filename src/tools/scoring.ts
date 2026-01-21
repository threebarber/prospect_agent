import { ChatOpenAI } from '@langchain/openai';
import { config } from '../config.js';
import { ApolloOrganization, EnhancedICPData, EnhancedCompanyScore } from '../types.js';
import { z } from 'zod';

// Schema for individual company score
const CompanyScoreSchema = z.object({
  companyName: z.string(),
  score: z.number().min(0).max(100),
  reason: z.string(),
  signals: z.string(),
  techMatch: z.string(),
  techGaps: z.string(),
  competitor: z.string(),
  switching: z.enum(['high', 'medium', 'low', 'unknown']),
  growth: z.string(),
  timing: z.enum(['hot', 'warm', 'cold', 'unknown']),
});

// Schema for batch scoring response
const BatchScoreResponseSchema = z.object({
  scores: z.array(CompanyScoreSchema),
});

type CompanyScoreData = z.infer<typeof CompanyScoreSchema>;
type BatchScoreResponse = z.infer<typeof BatchScoreResponseSchema>;

/**
 * Score multiple companies in a single OpenAI call using structured outputs
 */
export async function scoreCompaniesWithOpenAI(
  companies: ApolloOrganization[],
  icp: EnhancedICPData,
  targetCompanyName: string
): Promise<Map<string, EnhancedCompanyScore>> {
  const llm = new ChatOpenAI({
    modelName: 'gpt-4o-mini',
    temperature: 0,
    openAIApiKey: config.openaiApiKey,
  });

  // Build company summaries for scoring
  const companySummaries = companies.map((org, idx) => {
    const keywords = org.keywords?.slice(0, 15).join(', ') || 'none';
    return `
${idx + 1}. ${org.name}
   - Industry: ${org.industry || 'unknown'}
   - Size: ${org.estimated_num_employees || 0} employees
   - Revenue: ${org.organization_revenue_printed || 'unknown'}
   - Location: ${org.city || 'unknown'}, ${org.state || 'unknown'}, ${org.country || 'unknown'}
   - Founded: ${org.founded_year || 'unknown'}
   - Keywords/Tags: ${keywords}
   - Public/Private: ${org.publicly_traded_symbol ? `Public (${org.publicly_traded_symbol})` : 'Private'}
   - LinkedIn: ${org.linkedin_url || 'none'}
   - Website: ${org.website_url || 'none'}`.trim();
  });

  const prompt = `You are an expert sales analyst evaluating prospect companies for ${targetCompanyName}.

TARGET ICP (Ideal Customer Profile):
- Industries: ${icp.industries}
- Company Sizes: ${icp.sizes}
- Decision-Maker Roles: ${icp.roles}
- Pain Points: ${icp.painPoints}
- Value Proposition: ${icp.valueProp}
${icp.tech ? `- Ideal Tech Stack: ${icp.tech}` : ''}
${icp.integrations ? `- Integration Partners: ${icp.integrations}` : ''}
${icp.techSignals ? `- Tech Buying Signals: ${icp.techSignals}` : ''}
${icp.funding ? `- Ideal Funding Stages: ${icp.funding}` : ''}
${icp.businessModel ? `- Business Model: ${icp.businessModel}` : ''}
${icp.revenue ? `- Revenue Ranges: ${icp.revenue}` : ''}
${icp.geo ? `- Geographic Focus: ${icp.geo}` : ''}
${icp.exclude ? `- Disqualifiers: ${icp.exclude}` : ''}

COMPANIES TO SCORE:
${companySummaries.join('\n\n')}

INSTRUCTIONS:
For each company, analyze how well they match the ICP and provide:

1. **score** (0-100): Overall ICP fit score
   - 90-100: Perfect fit across all dimensions
   - 70-89: Strong fit with minor gaps
   - 50-69: Moderate fit with some concerns
   - 30-49: Weak fit with significant gaps
   - 0-29: Poor fit, likely not a good prospect

2. **reason**: One clear sentence explaining the score (why they fit or don't fit)

3. **signals**: Buying signals based on the data provided:
   - Look for: growth indicators (employee count, revenue range), funding stage, recent founding, public/private status
   - Examples: "Fast-growing company in target vertical", "Well-funded Series B indicates buying power", "Enterprise-scale with 500+ employees"
   - If no clear signals: "Limited growth signals from available data" or "Stable company profile"

4. **techMatch** (optional): Technologies from keywords that match ICP tech stack
   - Extract any tech-related keywords that align with target tech stack
   - Format: "Uses Salesforce, HubSpot" or "none detected"

5. **techGaps** (optional): Missing technologies that target product addresses
   - Infer from keywords what they might be missing
   - Format: "No CRM detected, manual processes likely" or "unknown"

6. **competitor** (optional): Competitor usage detected from keywords
   - Look for competing solution names in keywords
   - Format: specific competitor name or "none detected"

7. **switching** (optional): Likelihood to switch from competitor
   - "high": Clear pain points or growth stage indicates need
   - "medium": Some indicators but stable
   - "low": Well-established with incumbent
   - "unknown": Insufficient data

8. **growth**: Growth trajectory and indicators
   - Analyze: employee count, revenue, founding year, funding, public/private status
   - Format: "Hypergrowth startup (200 employees, Series B)" or "Stable mid-market company"

9. **timing**: Buying timing assessment
   - "hot": Recently funded, fast growth, or clear expansion signals
   - "warm": Some growth indicators, stable company
   - "cold": No recent activity or signals
   - "unknown": Insufficient data

SCORING CRITERIA:
- Industry Match (25 points): Does their industry align with target industries?
- Size Match (20 points): Does company size match target employee/revenue ranges?
- Geographic Match (10 points): Are they in target regions?
- Tech Fit (15 points): Do their keywords suggest they use/need target tech?
- Growth Stage (15 points): Are they in the right funding/growth stage?
- Business Model (15 points): Does their model align (B2B, SaaS, etc.)?

Return scores for ALL ${companies.length} companies in order.`;

  try {
    const response = await llm.invoke([
      {
        role: 'user',
        content: prompt,
      },
    ], {
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'batch_company_scores',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              scores: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    companyName: { type: 'string' },
                    score: { type: 'number', minimum: 0, maximum: 100 },
                    reason: { type: 'string' },
                    signals: { type: 'string' },
                    techMatch: { type: 'string' },
                    techGaps: { type: 'string' },
                    competitor: { type: 'string' },
                    switching: { type: 'string', enum: ['high', 'medium', 'low', 'unknown'] },
                    growth: { type: 'string' },
                    timing: { type: 'string', enum: ['hot', 'warm', 'cold', 'unknown'] },
                  },
                  required: ['companyName', 'score', 'reason', 'signals', 'techMatch', 'techGaps', 'competitor', 'switching', 'growth', 'timing'],
                  additionalProperties: false,
                },
              },
            },
            required: ['scores'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.content.toString();
    const parsed = JSON.parse(content) as BatchScoreResponse;

    // Validate with Zod
    const validated = BatchScoreResponseSchema.parse(parsed);

    // Convert to map for easy lookup
    const scoreMap = new Map<string, EnhancedCompanyScore>();

    validated.scores.forEach((scoreData) => {
      scoreMap.set(scoreData.companyName, {
        score: Math.round(scoreData.score),
        reason: scoreData.reason,
        signals: scoreData.signals,
        techMatch: scoreData.techMatch,
        techGaps: scoreData.techGaps,
        competitor: scoreData.competitor,
        switching: scoreData.switching,
        growth: scoreData.growth,
        timing: scoreData.timing,
      });
    });

    return scoreMap;
  } catch (error) {
    throw new Error(`OpenAI scoring error: ${error instanceof Error ? error.message : String(error)}`);
  }
}
