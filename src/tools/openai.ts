import { ChatOpenAI } from '@langchain/openai';
import { config } from '../config.js';
import { EnhancedApolloFilters, EnhancedApolloFiltersSchema, EnhancedICPData } from '../types.js';

export async function generateEnhancedApolloFilters(icp: EnhancedICPData): Promise<EnhancedApolloFilters> {
  const llm = new ChatOpenAI({
    modelName: 'gpt-4o-mini',
    temperature: 0,
    openAIApiKey: config.openaiApiKey,
  });

  const prompt = `You are an expert at converting ICP profiles into Apollo.io search filters with adaptive learning about filter effectiveness.

LEARNING HEURISTICS (Apply these insights when building filters):
1. ✅ EMPLOYEE RANGES: Most reliable filter (95% effectiveness). Use 2-3 adjacent ranges. Safe to adjust in any direction.
2. ✅ KEYWORDS: High precision (85% effectiveness). Start with 5-7 specific terms from industries/pain points. Can broaden if needed.
3. ✅ LOCATIONS: Very reliable (90% effectiveness). Use 2-4 regions. Safe to expand for volume.
4. ❌ FUNDING STAGE: OFTEN OVER-CONSTRAINS (40% effectiveness). Many companies lack funding data. Use ONLY if critical to ICP, prefer 3+ stages.
5. ⚠️ TECHNOLOGIES: High precision but LOW RECALL (50% effectiveness). DRASTICALLY reduces volume. Use ONLY for highly technical ICPs with 2-3 max.
6. ⚠️ REVENUE RANGE: Sparse Apollo data (45% effectiveness). Many companies missing revenue. Use broad ranges or omit.
7. ❌ FUNDING DATE: Very restrictive (35% effectiveness). Use ONLY for timing-sensitive ICPs (recent funding signals).
8. ✅ FOUNDED YEAR: Moderately effective (70% effectiveness). Good for age-based targeting.

FILTER PRIORITY STRATEGY:
- ALWAYS include: employee_ranges (2-3 ranges), keywords (5-7 terms), locations (2-3 regions)
- CAREFULLY consider: funding_stage (prefer broad/omit), revenue_range (prefer broad/omit)
- SPARINGLY use: technologies (only if ICP is highly technical), funding_date (only if timing-critical)
- Balance precision vs. recall: Start with proven filters, add restrictive ones only when clearly justified

ICP DATA:
- Industries: ${icp.industries}
- Company sizes: ${icp.sizes}
- Buyer roles: ${icp.roles}
- Pain points: ${icp.painPoints}
${icp.tech ? `- Customer tech stack: ${icp.tech}` : ''}
${icp.integrations ? `- Integration partners: ${icp.integrations}` : ''}
${icp.techSignals ? `- Tech signals: ${icp.techSignals}` : ''}
${icp.funding ? `- Ideal funding stages: ${icp.funding}` : ''}
${icp.businessModel ? `- Business model: ${icp.businessModel}` : ''}
${icp.revenue ? `- Revenue ranges: ${icp.revenue}` : ''}
${icp.geo ? `- Geographic focus: ${icp.geo}` : ''}
${icp.triggers ? `- Buying triggers: ${icp.triggers}` : ''}
${icp.exclude ? `- Disqualifiers: ${icp.exclude}` : ''}
${icp.redFlags ? `- Red flags: ${icp.redFlags}` : ''}

INSTRUCTIONS:
1. Convert company size ranges to Apollo employee_ranges (options: "1-10", "11-50", "51-200", "201-500", "501-1000", "1001-5000", "5001-10000"). Use 2-3 adjacent ranges. EXCLUDE "10001+" ranges.
2. Generate 5-7 keyword tags from industries, pain points, and tech ecosystem (high-precision terms)
3. Set 2-3 geographic locations based on geo focus (default: ["United States", "Canada"] for broader coverage)
4. ONLY add funding_stage if ICP EXPLICITLY requires funded companies - if added, use 3+ stages (e.g., ["series_a", "series_b", "series_c", "series_d"])
5. ONLY add technologies if ICP is highly technical with specific tech requirements - limit to 2-3 max (e.g., ["salesforce", "hubspot"])
6. ONLY add revenue if ICP has specific revenue requirements - use broad ranges (e.g., ["10M-50M", "50M-100M", "100M-250M"])
7. AVOID funding_date_range unless ICP explicitly mentions "recent funding" or timing signals
8. Add excluded keywords based on disqualifiers (e.g., ["retail", "consumer"] if B2B focused)
9. Set publicly_traded_symbol only if ICP explicitly targets public/private companies
10. Prefer omitting optional filters over guessing - let the agent iterate and broaden if needed

Return a valid JSON object matching this schema:
{
  "organization_num_employees_ranges": ["51-200", "201-500", "501-1000"],
  "q_organization_keyword_tags": ["b2b saas", "hr technology", "payroll", "workforce management"],
  "organization_locations": ["United States", "Canada"],
  "organization_latest_funding_stage_cd": ["series_a", "series_b", "series_c", "series_d"],
  "revenue_range": ["10M-50M", "50M-100M", "100M-250M"],
  "organization_technologies": ["salesforce", "workday"],
  "excluded_keywords": ["retail", "consumer"]
}

CRITICAL - ADAPTIVE FILTER DESIGN:
- Default to HIGH-RECALL filters (employee ranges, keywords, locations) - the agent will iterate to improve precision
- Avoid over-constraining with low-effectiveness filters (funding, tech, revenue) unless ICP is very specific
- Remember: It's better to get 50 companies and score them than to get 0 companies from over-filtering
- The agent has self-improvement capabilities - it will adjust filters across iterations to optimize results`;

  try {
    const response = await llm.invoke([
      {
        role: 'user',
        content: prompt,
      },
    ]);

    const content = response.content.toString();

    // Extract JSON from the response (handle markdown code blocks)
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);
    const validated = EnhancedApolloFiltersSchema.parse(parsed);

    return validated;
  } catch (error) {
    throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Legacy export for backward compatibility
export const generateApolloFilters = generateEnhancedApolloFilters;
