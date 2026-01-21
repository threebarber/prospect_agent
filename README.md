# AI Lead Generation Agent

An autonomous AI agent with **self-improvement capabilities** that researches target companies, finds matching prospects, and scores them with buying signals. Built with LangChain JS, OpenAI, Perplexity, and Apollo APIs.

## Features

### Core Capabilities
- **Comprehensive ICP Research**: Automatically researches 20+ ICP dimensions using Perplexity AI with structured outputs
- **Adaptive Filter Generation**: Uses GPT-4o-mini with learned filter effectiveness heuristics
- **Company Discovery**: Finds matching companies via Apollo's organization search API with advanced filters
- **AI-Powered Scoring**: Scores each prospect across 8+ intelligence dimensions using Perplexity
- **Enhanced CSV Export**: Outputs 30+ fields including buying signals, tech stack, competitive intelligence

### 🔄 Self-Improvement Loop (NEW)
The agent **autonomously iterates** up to 3 times to optimize results:

- **Quality Analysis**: After each search, analyzes result quantity and quality
- **Intelligent Diagnosis**: Identifies whether issue is quantity, quality, or both
- **Adaptive Adjustment**: Automatically applies learned strategies to improve filters
- **Learning Heuristics**: Uses built-in knowledge of Apollo filter effectiveness
- **Target-Driven**: Continues until finding 20+ high-scoring prospects (>=60) or max iterations

**Learning Patterns Applied**:
- Funding stage filters often over-constrain (40% effectiveness) → Relax or broaden
- Tech stack filters are high-precision but low-recall (50%) → Use sparingly
- Employee ranges are most reliable (95%) → Safe to adjust
- Revenue filters have sparse data (45%) → Broaden or remove
- Keywords offer high precision (85%) → Start specific, expand if needed

## Workflow

```
Input: Target Company URL
  ↓
1. Research Comprehensive ICP (Perplexity + JSON Schema)
   - 20+ dimensions: industries, sizes, roles, pain points, tech stack,
     funding, revenue, geo, triggers, competitors, etc.
  ↓
2. Generate Adaptive Search Filters (OpenAI + Learning Heuristics)
   - Applies filter effectiveness knowledge
   - Balances precision vs. recall
   - Avoids over-constraining
  ↓
3. Iterative Search Loop (up to 3 iterations)
   ├─ Search Companies (Apollo API)
   ├─ Score Companies (Perplexity + 8 intelligence dimensions)
   ├─ Analyze Quality (diagnose quantity/quality issues)
   ├─ Adjust Filters (apply learned strategies)
   └─ Repeat until 20+ high-scorers or max iterations
  ↓
4. Output Best Prospects
   - 30+ fields per prospect
   - Priority tiers (high/medium/low)
   - Outreach angles based on signals
   - Export to CSV
```

## Prerequisites

- Node.js 18+ (for ES modules support)
- API Keys:
  - [OpenAI API Key](https://platform.openai.com/api-keys)
  - [Perplexity API Key](https://www.perplexity.ai/settings/api)
  - [Apollo API Key](https://apollo.io/api)

## Installation

1. Clone the repository or download the files

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` and add your API keys:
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

Run the agent with a target company URL:

```bash
npm run dev https://rippling.com
```

Or specify a company name:

```bash
npm run dev https://example.com "Example Corp"
```

## How the Self-Improvement Loop Works

The agent uses an **adaptive learning system** to optimize search results across iterations:

### Iteration Flow

1. **Initial Search** (Iteration 1)
   - Applies OpenAI-generated filters based on ICP
   - Filters are designed with learned heuristics (favor high-recall filters)
   - Searches Apollo API and scores prospects

2. **Quality Diagnosis**
   - Counts high-scoring prospects (score >= 60)
   - Calculates average score
   - Identifies issue type:
     - **Quantity**: < 10 results → Need to broaden filters
     - **Quality**: Avg score < 50 → Need better targeting
     - **Both**: < 20 high-scorers → Balance precision/recall

3. **Adaptive Adjustment**
   - Applies learned strategies based on diagnosis:
     - **Broaden employee range**: Add adjacent size ranges
     - **Relax funding stage**: Add more stages or remove entirely
     - **Reduce tech requirements**: Remove or reduce tech filters
     - **Expand keywords**: Reduce specificity
     - **Remove strictest filter**: Remove most restrictive constraint

4. **Iterate** (up to 3 times total)
   - Repeats search with adjusted filters
   - Accumulates prospects across iterations (no duplicates)
   - Stops when 20+ high-scorers found or max iterations reached

### Example Iteration Sequence

**Iteration 1**: Initial filters too strict → Only 5 companies found
- **Diagnosis**: Quantity issue
- **Action**: Relax funding stage filter (remove series_a requirement)

**Iteration 2**: More companies but low scores → 25 companies, avg score 45
- **Diagnosis**: Quality issue
- **Action**: Reduce tech requirements (remove Salesforce filter)

**Iteration 3**: Balanced results → 40 companies, 22 high-scorers (avg 68)
- **Success**: Target achieved!

### Example Output

```
🚀 Starting AI-powered lead generation with self-improvement loop for: https://rippling.com

📚 Filter Effectiveness Heuristics (Apollo API):
────────────────────────────────────────────────────────────────────────────────
  ✅ organization num employees ranges: Most reliable filter. Apollo has good employee data.
  ✅ organization locations: Very reliable geographic filtering. Widely supported.
  ✅ q organization keyword tags: High precision when keywords are well-chosen.
  ⚠️ organization technologies: High precision but LOW RECALL. Use only for technical ICPs.
  ❌ organization latest funding stage cd: OFTEN OVER-CONSTRAINS! Use sparingly.
────────────────────────────────────────────────────────────────────────────────

📊 Step 1/5: Researching comprehensive target company ICP...
✓ ICP research complete

📋 Parsed ICP:
  Core:
    - Industries: HR Technology, B2B SaaS, Payroll Software
    - Sizes: 50-500 employees, $10M-$100M revenue
    - Roles: CEO, CFO, CHRO, VP of HR, VP of IT
    - Pain Points: Fragmented HR systems, Manual payroll processes
    - Value Prop: All-in-one platform for HR, IT, and Finance

🎯 Step 2/5: Generating intelligent Apollo search filters...
✓ Filters generated (using learning heuristics)

🔄 Step 3/5: Beginning iterative search with quality analysis...

================================================================================
🔍 SEARCH ITERATION 1/3
================================================================================

📡 Searching Apollo API...
✓ Found 8 companies

🎯 Step 4/5: Scoring companies with comprehensive intelligence...
[Scoring progress...]

================================================================================
🔍 SEARCH ITERATION 1 - QUALITY ANALYSIS
================================================================================
📊 Results: 8 companies found
🎯 Scored: 8 companies
⭐ High Scorers (>=60): 3 companies
📈 Average Score: 52/100

🔎 Diagnosis: QUANTITY issue detected
💡 Only 8 companies returned. Need to broaden search filters.
🔧 Strategy: RELAX FUNDING STAGE
================================================================================

🔧 Iteration 1 did not meet target. Adjusting filters for iteration 2...

📝 Filter Adjustments:
Applied "relax funding stage":
  - Funding stages: series_a, series_b → series_a, series_b, series_c, series_d

================================================================================
🔍 SEARCH ITERATION 2/3
================================================================================
[Continues until target achieved...]

================================================================================
📊 FINAL RESULTS SUMMARY
================================================================================

Iteration History:
────────────────────────────────────────────────────────────────────────────────
  Iteration 1:
    Results: 8 found, 8 scored
    High Scorers: 3 companies (>=60)
    Average Score: 52/100
    Adjustment: Need to broaden search filters.

  Iteration 2:
    Results: 35 found, 35 scored
    High Scorers: 22 companies (>=60)
    Average Score: 68/100

────────────────────────────────────────────────────────────────────────────────

✅ Final Output:
   Total Qualified Prospects: 28 (score >= 60)
   High-Scoring Prospects: 22 (score >= 60)
   Iterations Used: 2/3
================================================================================

Top Prospects:
─────────────────────────────────────────────────────────────

1. Acme Corp (Score: 85/100)
   Industry: HR Technology
   Employees: 250
   Location: San Francisco, CA
   Website: https://acme.com
   Fit Reason: Strong alignment with target industries and pain points
   Signals: Recent Series B funding, hiring 20+ engineers

...

Score Distribution:
─────────────────────────────────────────────────────────────
  90-100: 2 prospects
  80-89: 8 prospects
  70-79: 10 prospects
  60-69: 3 prospects

═══════════════════════════════════════════════════════════════

✅ Results saved to: output/leads_2026-01-04.csv

🎉 Success! Found 23 qualified prospects.
```

## Project Structure

```
lead_agent/
├── src/
│   ├── agent.ts              # Main agent orchestration
│   ├── config.ts             # Configuration and env validation
│   ├── index.ts              # CLI entry point
│   ├── types.ts              # TypeScript types and schemas
│   ├── tools/
│   │   ├── perplexity.ts     # Perplexity API integration
│   │   ├── openai.ts         # OpenAI API integration
│   │   └── apollo.ts         # Apollo API integration
│   └── utils/
│       ├── parsers.ts        # Response parsing utilities
│       └── output.ts         # CSV generation and summary
├── output/                   # Generated CSV files
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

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

### Cost Optimization

- **Perplexity**: ~$0.005 per API call
- **OpenAI GPT-4o-mini**: ~$0.0001 per 1K tokens
- **Apollo**: Free tier available (599 credits on trial)

Typical costs per target company:
- ICP Research: 1 Perplexity call ($0.005)
- Filter Generation: 1 OpenAI call (~$0.001)
- Company Scoring: 50-100 Perplexity calls ($0.25-$0.50)
- **Total**: ~$0.25-$0.51 per target company

## How It Works

### 1. ICP Research (Perplexity)

The agent sends a structured prompt to Perplexity's Sonar model to research the target company's website and extract:
- Target industries
- Target company sizes
- Decision-maker roles
- Pain points
- Value proposition

Response format: `INDUSTRIES|...|SIZES|...|ROLES|...|POINTS|...|VALUE|...`

### 2. Apollo Filter Generation (OpenAI)

GPT-4o-mini analyzes the ICP and generates Apollo API search filters:
- Employee count ranges matching target sizes
- Industry keywords derived from industries and pain points

Uses structured JSON output for reliability.

### 3. Company Search (Apollo)

The agent queries Apollo's organization search API with:
- Generated employee ranges
- Industry keywords
- Location filter (United States)

Returns up to 100 matching companies.

### 4. Company Scoring (Perplexity)

For each company, the agent:
- Provides company context (name, industry, size, revenue, keywords)
- Provides ICP context (target industries, sizes, pain points)
- Asks Perplexity to score 0-100 for ICP fit
- Requests buying signals (funding, hiring, product launches)

Response format: `SCORE|...|REASON|...|SIGNALS|...`

### 5. Filtering & Output

Companies scoring >= `MINIMUM_SCORE` (default 60) are:
- Sorted by score
- Enriched with target company data
- Exported to CSV
- Summarized in console

## Building for Production

Compile TypeScript to JavaScript:

```bash
npm run build
```

Run the compiled version:

```bash
npm start https://rippling.com
```

## Comparison to Make.com

This LangChain JS implementation replaces the Make.com workflow with several advantages:

### Make.com Workflow (15+ operations)
1. Airtable trigger
2. Perplexity ICP research
3. Regex parser for ICP
4. GPT Apollo filters
5. JSON parser
6. Apollo org search
7. Iterator
8. Perplexity scoring (loop)
9. Regex parser for scores
10. Filter module
11. Google Sheets output

### LangChain Agent (Simplified)
- Native TypeScript with full control
- Direct API integrations
- No parsing hell (structured outputs)
- Autonomous decision-making capability
- Error handling and retries
- Cost-effective ($0.25-$0.51 per run)
- Easy to extend and customize

## Extending the Agent

### Add More Apollo Filters

Edit `src/tools/apollo.ts` to use additional filters:

```typescript
const response = await axios.post(APOLLO_ORGANIZATIONS_URL, {
  page: 1,
  per_page: config.resultsPerPage,
  organization_locations: ['United States'],
  q_organization_keyword_tags: filters.keywords,
  organization_num_employees_ranges: filters.employee_ranges,

  // Add more filters:
  organization_latest_funding_stage_cd: ['seed', 'series_a'],
  revenue_range: ['$1M-$10M', '$10M-$50M'],
  // ... etc
});
```

### Add People Search

When Apollo paid plan is available:

```typescript
// src/tools/apollo.ts
export async function searchPeople(
  organizationId: string,
  titles: string[]
): Promise<Person[]> {
  const response = await axios.post(
    'https://api.apollo.io/v1/people/search',
    {
      organization_ids: [organizationId],
      person_titles: titles,
      per_page: 10,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': config.apolloApiKey,
      },
    }
  );

  return response.data.people;
}
```

### Add Autonomous Iteration

Implement logic to adjust filters if results are poor:

```typescript
// In agent.ts
if (qualifiedProspects.length < 20) {
  console.log('Not enough prospects, broadening search...');
  // Adjust filters and retry
}
```

## Troubleshooting

### "Missing required environment variables"
- Make sure you've copied `.env.example` to `.env`
- Fill in all required API keys

### "Perplexity API error"
- Check your API key is valid
- Verify you have credits remaining

### "Apollo API error"
- Check your API key
- Verify you haven't exceeded rate limits (50/min, 200/hr, 600/day)

### "Failed to parse response"
- LLM responses may occasionally be malformed
- The agent will skip failed companies and continue
- Check console logs for details

## License

MIT

## Contributing

Contributions are welcome! Feel free to:
- Add new features
- Improve error handling
- Optimize API usage
- Add tests
- Improve documentation

## Support

For issues or questions, please open an issue on the GitHub repository.
