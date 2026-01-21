import axios from 'axios';
import { config } from '../config.js';

const PERPLEXITY_API_URL = 'https://api.perplexity.ai/chat/completions';

// JSON Schema for enhanced ICP response
const ICP_SCHEMA = {
  type: 'object',
  properties: {
    industries: {
      type: 'string',
      description: 'Comma-separated list of 3-5 target industries',
    },
    sizes: {
      type: 'string',
      description: 'Company sizes including employee ranges and revenue ranges, comma-separated',
    },
    roles: {
      type: 'string',
      description: 'Comma-separated list of 5-7 decision-maker titles (C-level/VP)',
    },
    painPoints: {
      type: 'string',
      description: 'Comma-separated list of 3-5 specific problems they solve',
    },
    valueProp: {
      type: 'string',
      description: 'One sentence describing their value proposition',
    },
    tech: {
      type: 'string',
      description: 'Comma-separated technologies their customers typically use',
    },
    integrations: {
      type: 'string',
      description: 'Comma-separated platforms/systems they integrate with',
    },
    techSignals: {
      type: 'string',
      description: 'Technologies that signal buying intent',
    },
    funding: {
      type: 'string',
      description: 'Comma-separated ideal funding stages (seed, series_a, series_b, etc.)',
    },
    businessModel: {
      type: 'string',
      description: 'Primary business model (B2B SaaS, B2C, marketplace, etc.)',
    },
    revenue: {
      type: 'string',
      description: 'Comma-separated revenue ranges of ideal customers',
    },
    geo: {
      type: 'string',
      description: 'Geographic focus (countries/regions)',
    },
    triggers: {
      type: 'string',
      description: 'Comma-separated buying triggers',
    },
    salesCycle: {
      type: 'string',
      description: 'Typical sales cycle length',
    },
    exclude: {
      type: 'string',
      description: 'Comma-separated industries or types to exclude',
    },
    redFlags: {
      type: 'string',
      description: 'Comma-separated red flag indicators',
    },
    competitors: {
      type: 'string',
      description: 'Comma-separated list of 2-3 main competitors',
    },
    differentiation: {
      type: 'string',
      description: 'How they differentiate from competitors',
    },
    winningSegments: {
      type: 'string',
      description: 'Which customer segments they typically win',
    },
  },
  required: ['industries', 'sizes', 'roles', 'painPoints', 'valueProp'],
};

// JSON Schema for company scoring response
const SCORING_SCHEMA = {
  type: 'object',
  properties: {
    score: {
      type: 'integer',
      description: 'ICP fit score from 0-100',
      minimum: 0,
      maximum: 100,
    },
    reason: {
      type: 'string',
      description: 'One sentence explanation of the score',
    },
    signals: {
      type: 'string',
      description: 'Recent buying signals or "none found"',
    },
    techMatch: {
      type: 'string',
      description: 'Technologies they use that match ICP',
    },
    techGaps: {
      type: 'string',
      description: 'Missing technologies that target product addresses',
    },
    competitor: {
      type: 'string',
      description: 'Competitor name or "none detected"',
    },
    switching: {
      type: 'string',
      description: 'Switching likelihood: high, medium, low, or unknown',
    },
    growth: {
      type: 'string',
      description: 'Growth trajectory and indicators',
    },
    timing: {
      type: 'string',
      description: 'hot, warm, or cold with brief explanation',
    },
  },
  required: ['score', 'reason', 'signals'],
};

export async function researchEnhancedICP(companyUrl: string, companyName: string): Promise<string> {
  const prompt = `Research ${companyUrl} to identify ${companyName}'s ideal customer profile (ICP).

Extract comprehensive information about:
1. Target industries (3-5 specific industries they serve)
2. Target company sizes (both employee ranges like "50-200 employees" AND revenue ranges like "$10M-$50M")
3. Decision-maker titles (5-7 C-level/VP roles with budget authority)
4. Pain points (3-5 specific problems they solve)
5. Value proposition (one clear sentence)
6. Customer tech stack (technologies their customers typically use - CRMs, payment systems, etc.)
7. Integration partners (platforms they integrate with)
8. Tech buying signals (what technologies indicate good fit)
9. Ideal funding stages (seed, series_a, series_b, series_c, etc.)
10. Business model (B2B SaaS, B2C, marketplace, etc.)
11. Revenue ranges (typical revenue of their customers)
12. Geographic focus (regions they primarily serve)
13. Buying triggers (events that cause purchases - new funding, leadership changes, etc.)
14. Sales cycle (typical length)
15. Exclusions (industries or company types to avoid)
16. Red flags (indicators of poor fit)
17. Main competitors (2-3 top competitors)
18. Differentiation (how they stand out from competitors)
19. Winning segments (customer types where they excel)

If specific information isn't available, make reasonable inferences based on the company's industry and market positioning.

Return all fields as comma-separated values where applicable.`;

  try {
    const response = await axios.post(
      PERPLEXITY_API_URL,
      {
        model: 'sonar',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            schema: ICP_SCHEMA,
          },
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.perplexityApiKey}`,
        },
      }
    );

    const content = response.data.choices[0].message.content;

    // Parse JSON response
    const parsed = JSON.parse(content);

    // Convert JSON to legacy pipe-delimited format for backward compatibility
    const parts = [
      `INDUSTRIES|${parsed.industries}`,
      `SIZES|${parsed.sizes}`,
      `ROLES|${parsed.roles}`,
      `POINTS|${parsed.painPoints}`,
      `VALUE|${parsed.valueProp}`,
    ];

    if (parsed.tech) parts.push(`TECH|${parsed.tech}`);
    if (parsed.integrations) parts.push(`INTEGRATIONS|${parsed.integrations}`);
    if (parsed.techSignals) parts.push(`TECH_SIGNALS|${parsed.techSignals}`);
    if (parsed.funding) parts.push(`FUNDING|${parsed.funding}`);
    if (parsed.businessModel) parts.push(`BMODEL|${parsed.businessModel}`);
    if (parsed.revenue) parts.push(`REVENUE|${parsed.revenue}`);
    if (parsed.geo) parts.push(`GEO|${parsed.geo}`);
    if (parsed.triggers) parts.push(`TRIGGERS|${parsed.triggers}`);
    if (parsed.salesCycle) parts.push(`CYCLE|${parsed.salesCycle}`);
    if (parsed.exclude) parts.push(`EXCLUDE|${parsed.exclude}`);
    if (parsed.redFlags) parts.push(`REDFLAG|${parsed.redFlags}`);
    if (parsed.competitors) parts.push(`COMPETITORS|${parsed.competitors}`);
    if (parsed.differentiation) parts.push(`DIFF|${parsed.differentiation}`);
    if (parsed.winningSegments) parts.push(`WINSEG|${parsed.winningSegments}`);

    return parts.join('|');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`Perplexity API error: ${error.response?.data?.error || error.message}`);
    }
    throw error;
  }
}

export async function scoreCompanyEnhanced(
  companyName: string,
  websiteUrl: string,
  industry: string,
  employees: number,
  revenue: string,
  city: string,
  state: string,
  foundedYear: number | undefined,
  keywords: string[],
  linkedinUrl: string | undefined,
  targetCompanyName: string,
  icp: {
    industries: string;
    sizes: string;
    painPoints: string;
    tech?: string;
    integrations?: string;
    funding?: string;
    geo?: string;
    exclude?: string;
    triggers?: string;
  }
): Promise<string> {
  const keywordStr = keywords.slice(0, 15).join(', ');

  const prompt = `Research ${websiteUrl} to evaluate ${companyName} as a prospect for ${targetCompanyName}.

COMPANY CONTEXT:
- Name: ${companyName}
- Industry: ${industry}
- Size: ${employees} employees
- Revenue: ${revenue}
- Location: ${city}, ${state}
- Founded: ${foundedYear || 'unknown'}
- Keywords: ${keywordStr}
- LinkedIn: ${linkedinUrl || 'unknown'}

TARGET ICP (what we're looking for):
- Industries: ${icp.industries}
- Company sizes: ${icp.sizes}
- Pain points: ${icp.painPoints}
${icp.tech ? `- Ideal tech stack: ${icp.tech}` : ''}
${icp.integrations ? `- Integration partners: ${icp.integrations}` : ''}
${icp.funding ? `- Ideal funding: ${icp.funding}` : ''}
${icp.geo ? `- Geographic focus: ${icp.geo}` : ''}
${icp.exclude ? `- Disqualifiers: ${icp.exclude}` : ''}
${icp.triggers ? `- Buying triggers: ${icp.triggers}` : ''}

ANALYZE:
1. ICP Fit Score (0-100): How well do they match the target profile?
2. Fit Reason: One sentence explaining why they fit or don't fit
3. Buying Signals: Recent funding, executive hires, product launches, expansions, partnerships (last 3-6 months)
4. Technology Match: Do they use technologies from the ideal tech stack?
5. Technology Gaps: What technologies are they missing that the target product addresses?
6. Competitor Usage: Are they using a competing solution? Which one?
7. Switching Likelihood: How likely are they to switch? (high/medium/low/unknown)
8. Growth Trajectory: Are they growing, stable, or declining? What indicators?
9. Timing: Are they HOT (actively in-market), WARM (showing signals), or COLD (no activity)?

Provide specific, actionable intelligence based on recent information.`;

  try {
    const response = await axios.post(
      PERPLEXITY_API_URL,
      {
        model: 'sonar',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            schema: SCORING_SCHEMA,
          },
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.perplexityApiKey}`,
        },
      }
    );

    const content = response.data.choices[0].message.content;

    // Parse JSON response
    const parsed = JSON.parse(content);

    // Convert JSON to legacy pipe-delimited format for backward compatibility
    const parts = [
      `SCORE|${parsed.score}`,
      `REASON|${parsed.reason}`,
      `SIGNALS|${parsed.signals}`,
    ];

    if (parsed.techMatch) parts.push(`TECH_MATCH|${parsed.techMatch}`);
    if (parsed.techGaps) parts.push(`TECH_GAPS|${parsed.techGaps}`);
    if (parsed.competitor) parts.push(`COMPETITOR|${parsed.competitor}`);
    if (parsed.switching) parts.push(`SWITCHING|${parsed.switching}`);
    if (parsed.growth) parts.push(`GROWTH|${parsed.growth}`);
    if (parsed.timing) parts.push(`TIMING|${parsed.timing}`);

    return parts.join('|');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`Perplexity API error: ${error.response?.data?.error || error.message}`);
    }
    throw error;
  }
}

// Legacy exports for backward compatibility
export const researchICP = researchEnhancedICP;
export const scoreCompany = scoreCompanyEnhanced;
