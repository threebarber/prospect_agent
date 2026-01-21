# AI Lead Generation Agent - Enhanced Version 2.0

An autonomous AI agent that deeply researches target companies' ICPs, intelligently filters prospects using advanced Apollo search parameters, and provides comprehensive intelligence including buying signals, technology compatibility, competitive analysis, and timing assessment.

Built with LangChain JS, OpenAI GPT-4o-mini, Perplexity Sonar, and Apollo.io APIs.

## 🚀 New Enhanced Features (v2.0)

### Comprehensive ICP Research
- **Core ICP**: Industries, company sizes, buyer roles, pain points, value proposition
- **Technology Intelligence**: Customer tech stacks, integration partners, tech buying signals
- **Firmographic Signals**: Funding stages, business models, revenue ranges, geographic focus
- **Behavioral & Timing**: Buying triggers, sales cycle length, seasonal patterns
- **Disqualifiers**: Bad fit indicators, excluded industries, red flags
- **Competitive Context**: Main competitors, differentiation points, winning segments

### Advanced Apollo Filtering
- **Employee Ranges**: Precisely matched to ICP sizes
- **Revenue Filters**: Target companies by revenue brackets
- **Funding Stage Filters**: Focus on seed, series A-E, or mature companies
- **Technology Filters**: Find companies using specific tech stacks (Salesforce, HubSpot, etc.)
- **Geographic Filters**: Target specific countries, states, or cities
- **Retail Location Filters**: Exclude pure retail businesses
- **Public/Private Filters**: Include or exclude publicly traded companies
- **Founded Year Ranges**: Target companies founded within specific timeframes
- **Keyword Exclusions**: Filter out unwanted industries or business types

### Comprehensive Company Scoring
- **ICP Fit Score**: 0-100 scoring with detailed reasoning
- **Buying Signals**: Recent funding, executive hires, product launches, expansions
- **Technology Analysis**: Tech stack compatibility, integration opportunities, tech gaps
- **Competitive Intelligence**: Current competitor usage, switching likelihood
- **Growth Assessment**: Growth trajectory, hiring activity, momentum indicators
- **Timing Classification**: HOT (actively in-market), WARM (showing signals), COLD (no activity)

### Intelligent Prioritization
- **Priority Tiers**: HIGH (score 80+ && hot timing), MEDIUM, LOW
- **Outreach Angles**: AI-generated messaging suggestions based on intelligence
- **Enhanced CSV Output**: 30+ data fields including all intelligence

## Workflow

```
Input: Target Company URL
  ↓
1. Deep ICP Research (Perplexity Sonar)
   ✓ Core ICP (industries, sizes, roles, pains, value prop)
   ✓ Technology intelligence (tech stack, integrations, signals)
   ✓ Firmographic signals (funding, business model, revenue, geo)
   ✓ Behavioral triggers (what causes buying decisions)
   ✓ Disqualifiers (red flags, exclusions)
   ✓ Competitive context (competitors, differentiation)
  ↓
2. Intelligent Filter Generation (OpenAI GPT-4o-mini)
   ✓ Analyzes comprehensive ICP
   ✓ Selects relevant Apollo filters dynamically
   ✓ Configures employee ranges, keywords, locations
   ✓ Adds funding, revenue, technology filters as appropriate
   ✓ Excludes disqualified industries/types
  ↓
3. Advanced Company Search (Apollo.io)
   ✓ Searches with all configured filters
   ✓ Returns up to 100 matching organizations
   ✓ Post-filters excluded keywords
   ✓ Provides pagination info
  ↓
4. Comprehensive Scoring (Perplexity Sonar)
   ✓ Scores ICP fit (0-100)
   ✓ Identifies recent buying signals
   ✓ Analyzes technology compatibility
   ✓ Assesses competitive landscape
   ✓ Evaluates growth trajectory
   ✓ Classifies timing (hot/warm/cold)
  ↓
5. Filter, Prioritize & Output
   ✓ Filters by minimum score (default 60)
   ✓ Assigns priority tiers (high/medium/low)
   ✓ Generates outreach angles
   ✓ Exports to enhanced CSV (30+ columns)
   ✓ Displays detailed summary with distributions
```

## Prerequisites

- Node.js 18+ (for ES modules support)
- API Keys:
  - [OpenAI API Key](https://platform.openai.com/api-keys) - for GPT-4o-mini filter generation
  - [Perplexity API Key](https://www.perplexity.ai/settings/api) - for ICP research and scoring
  - [Apollo API Key](https://apollo.io/api) - for company search

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
```

3. Edit `.env` and add your API keys:
```env
OPENAI_API_KEY=sk-...
PERPLEXITY_API_KEY=pplx-...
APOLLO_API_KEY=...

# Optional configuration
MINIMUM_SCORE=60
MAX_COMPANIES_TO_SCORE=100
RESULTS_PER_PAGE=100
```

## Usage

Run the enhanced agent:

```bash
npm run dev https://rippling.com
```

Or specify a company name:

```bash
npm run dev https://example.com "Example Corp"
```

## Enhanced Output Example

```
🚀 Starting enhanced lead generation for: https://rippling.com

Step 1/5: Researching comprehensive target company ICP...
✓ ICP research complete

📋 Parsed ICP:
  Core:
    - Industries: HR Technology,Payroll Software,B2B SaaS
    - Sizes: 100-500 employees,501-1000 employees,$10M-$100M revenue
    - Roles: CHRO,CFO,CTO,VP HR,VP Finance
    - Pain Points: Fragmented HR/IT/Finance systems,Manual payroll,Compliance complexity
    - Value Prop: Rippling unifies HR, IT, and Finance into one platform
  Technology Intelligence:
    - Customer Tech Stack: Workday,BambooHR,ADP,Gusto
    - Integrations: Slack,Google Workspace,Okta
    - Tech Signals: uses legacy HRIS,multiple HR vendors
  Firmographic Signals:
    - Ideal Funding: series_b,series_c,growth
    - Business Model: B2B SaaS
    - Revenue Ranges: $10M-$100M
    - Geographic Focus: United States
  Behavioral & Timing:
    - Buying Triggers: rapid hiring,new CHRO hire,post-funding growth
  Disqualifiers:
    - Exclude: under 50 employees,manufacturing-only,non-US
    - Red Flags: enterprise 5000+ employees,heavy customization needs

Step 2/5: Generating intelligent Apollo search filters...
✓ Filters generated:
  Basic:
    - Employee ranges: 51-200, 201-500, 501-1000
    - Keywords: hr technology, payroll software, b2b saas, workforce management
    - Locations: United States
  Funding: series_b, series_c
  Revenue: 10M-50M, 50M-100M
  Technologies: workday, bamboohr, adp

Step 3/5: Searching Apollo with advanced filters...
  Apollo returned 87 companies (page 1 of 1, 87 total available)

Step 4/5: Scoring companies with comprehensive intelligence...
Scoring 87 companies (this may take a few minutes)...

  [1/87] Scoring Acme Corp...
    Score: 85/100 | Timing: warm | Growth: growing: 30% headcount increase, new office
    Strong fit in HR tech space with similar customer profile and recent growth signals

  [2/87] Scoring Example Inc...
    Score: 72/100 | Timing: hot | Growth: rapidly growing: Series B raise, hiring spree
    Moderate fit, actively hiring and showing buying intent

...

✓ Scored 87 companies

Step 5/5: Filtering and prioritizing qualified prospects...
✓ Found 23 qualified prospects (score >= 60)

═══════════════════════════════════════════════════════════════
                     📊 ENHANCED RESULTS SUMMARY
═══════════════════════════════════════════════════════════════

Total Qualified Prospects: 23

Priority Distribution:
─────────────────────────────────────────────────────────────
  🔥 High Priority: 5 prospects
  🔶 Medium Priority: 14 prospects
  ⚪ Low Priority: 4 prospects

Timing Assessment:
─────────────────────────────────────────────────────────────
  🔥 Hot (actively in-market): 7 prospects
  🌡️  Warm (showing signals): 12 prospects
  ❄️  Cold (no recent activity): 4 prospects

Top 5 Prospects:
─────────────────────────────────────────────────────────────

1. 🔥 Acme Corp (Score: 92/100) 🌡️
   Industry: HR Technology | Employees: 350 | San Francisco, CA
   Website: https://acme.com
   Fit Reason: Perfect ICP match - B2B SaaS in HR space, ideal size, addressing fragmentation
   💡 Signals: Series B funding $45M (3 months ago), hired new CHRO, expanding to NY office
   🔧 Tech Match: yes: uses Workday, BambooHR, needs integration layer
   ⚔️  Using Competitor: BambooHR (likely looking to consolidate)
   📧 Outreach Angle: Leverage recent signals: Series B funding, new CHRO hire

2. 🔥 TechCo Solutions (Score: 88/100) 🔥
   Industry: Business Software | Employees: 450 | Austin, TX
   Website: https://techco.com
   Fit Reason: Strong match - growing B2B SaaS, fragmented systems, expansion mode
   💡 Signals: Hiring 20+ roles including VP Operations, doubled ARR in 12 months
   🔧 Tech Match: yes: uses ADP, multiple point solutions
   📧 Outreach Angle: Address tech gaps: needs unified platform for scaling operations

...

Score Distribution:
─────────────────────────────────────────────────────────────
  90-100: 3 prospects
  80-89: 7 prospects
  70-79: 10 prospects
  60-69: 3 prospects

═══════════════════════════════════════════════════════════════

✅ Results saved to: output/leads_2026-01-04.csv

🎉 Success! Found 23 qualified prospects.
```

## Enhanced CSV Output Fields

The CSV export now includes 30+ fields organized into categories:

### Target Company Context
- Target Company
- Target Website
- Target Value Prop
- Target Pain Points
- Target Buyer Roles
- Target Ideal Tech
- Target Integrations

### Prospect Firmographics
- Prospect Company
- Prospect Website
- Prospect LinkedIn
- Prospect Industry
- Prospect Employee Count
- Prospect Revenue Range
- Prospect City, State, Country
- Prospect Founded Year
- Prospect Public/Private
- Prospect Phone

### Prospect Intelligence
- Prospect Score (0-100)
- Priority Tier (high/medium/low)
- Prospect Fit Reason
- Prospect Buying Signals
- Prospect Tech Stack
- Prospect Tech Gaps
- Prospect Competitor Usage
- Prospect Switching Likelihood
- Prospect Growth Trajectory
- Prospect Timing (hot/warm/cold)
- Outreach Angle

## Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | Yes | - | OpenAI API key for GPT-4o-mini |
| `PERPLEXITY_API_KEY` | Yes | - | Perplexity API key for Sonar model |
| `APOLLO_API_KEY` | Yes | - | Apollo.io API key |
| `MINIMUM_SCORE` | No | 60 | Minimum score to qualify a prospect |
| `MAX_COMPANIES_TO_SCORE` | No | 100 | Maximum number of companies to score |
| `RESULTS_PER_PAGE` | No | 100 | Apollo API results per page |

## Cost Breakdown (Per Target Company)

- **ICP Research** (1 Perplexity call): $0.005
- **Filter Generation** (1 OpenAI call): ~$0.001
- **Company Scoring** (50-100 Perplexity calls): $0.25-$0.50
- **Total**: ~$0.26-$0.51 per target company

Typical monthly usage (20 target companies): ~$5-$10

## What's New in v2.0

### ICP Research Enhancements
- ✅ Technology intelligence (customer tech stacks, integrations, signals)
- ✅ Firmographic signals (funding stages, business models, revenue, geography)
- ✅ Behavioral triggers (what causes buying decisions)
- ✅ Disqualifiers and red flags
- ✅ Competitive context and differentiation

### Apollo Filter Enhancements
- ✅ Revenue range filtering
- ✅ Funding stage filtering
- ✅ Technology stack filtering
- ✅ Geographic filtering (countries, states, cities)
- ✅ Retail location filtering
- ✅ Public/private company filtering
- ✅ Founded year range filtering
- ✅ Keyword exclusion filtering

### Company Scoring Enhancements
- ✅ Technology compatibility analysis
- ✅ Competitive intelligence (competitor usage, switching likelihood)
- ✅ Growth trajectory assessment
- ✅ Timing classification (hot/warm/cold)
- ✅ Enhanced buying signals (funding, hires, launches, expansions)

### Output Enhancements
- ✅ Priority tiers (high/medium/low based on score + timing)
- ✅ Outreach angles (AI-generated messaging suggestions)
- ✅ Enhanced CSV with 30+ data fields
- ✅ Detailed console summary with distributions
- ✅ Priority and timing distributions

## Project Structure

```
lead_agent/
├── src/
│   ├── agent.ts              # Enhanced agent orchestration
│   ├── config.ts             # Configuration and validation
│   ├── index.ts              # CLI entry point
│   ├── types.ts              # Enhanced TypeScript types
│   ├── tools/
│   │   ├── perplexity.ts     # Enhanced ICP research & scoring
│   │   ├── openai.ts         # Intelligent filter generation
│   │   └── apollo.ts         # Advanced organization search
│   └── utils/
│       ├── parsers.ts        # Enhanced response parsing
│       └── output.ts         # Enhanced CSV & summary generation
├── output/                   # Generated CSV files
├── agent_context_2.json      # Enhanced requirements spec
├── package.json
├── tsconfig.json
└── README_ENHANCED.md
```

## Roadmap

### Phase 2 (Future)
- People search (find specific decision-makers within companies)
- Email verification and deliverability
- Personalized outreach message generation
- Deeper competitive research
- Multi-source data enrichment (Clearbit, ZoomInfo, BuiltWith)

### Phase 3 (Future)
- Web interface for non-technical users
- Airtable/CRM integration
- Email automation integration
- Feedback loop for continuous ICP improvement
- Multi-company batch processing

## Comparison: Make.com vs Enhanced Agent

| Feature | Make.com Blueprint | Enhanced Agent v2.0 |
|---------|-------------------|---------------------|
| ICP Sections | 5 basic fields | 20+ fields across 6 categories |
| Apollo Filters | 2 (employees, keywords) | 10+ dynamic filters |
| Scoring Intelligence | 3 fields | 8+ intelligence fields |
| Output Fields | 14 | 30+ |
| Priority Tiers | No | Yes (high/medium/low) |
| Timing Assessment | No | Yes (hot/warm/cold) |
| Outreach Angles | No | Yes (AI-generated) |
| Technology Analysis | No | Yes (stack, gaps, compatibility) |
| Competitive Intel | No | Yes (usage, switching) |
| Growth Assessment | No | Yes (trajectory, indicators) |
| Dynamic Filtering | No | Yes (intelligent selection) |
| Error Handling | Limited | Comprehensive |
| Code Complexity | 15+ modules | Clean TypeScript |
| Cost Per Run | ~$0.30 | ~$0.26-$0.51 |
| Execution Time | Unknown | <5 minutes |

## Support

For issues or questions, open an issue on GitHub.

## License

MIT
