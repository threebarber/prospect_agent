# Changelog

## Version 2.0 - Enhanced Intelligence (2026-01-04)

### 🎉 Major Features Added

#### Comprehensive ICP Research
- **Technology Intelligence**: Extract customer tech stacks, integration partners, and tech buying signals
- **Firmographic Signals**: Identify ideal funding stages, business models, revenue ranges, and geographic focus
- **Behavioral & Timing**: Discover buying triggers, sales cycle length, and seasonal patterns
- **Disqualifiers**: Understand bad fit indicators, excluded industries, and red flags
- **Competitive Context**: Research main competitors, differentiation points, and winning segments

#### Advanced Apollo Filtering
- **Revenue Range Filters**: Target companies by specific revenue brackets
- **Funding Stage Filters**: Focus on seed through Series E, or mature companies
- **Technology Stack Filters**: Find companies using specific platforms (Salesforce, HubSpot, etc.)
- **Geographic Precision**: Filter by countries, states, or specific cities
- **Retail Location Filters**: Exclude pure retail businesses
- **Public/Private Filters**: Include or exclude publicly traded companies
- **Founded Year Ranges**: Target companies founded within specific timeframes
- **Keyword Exclusions**: Filter out unwanted industries post-search

#### Comprehensive Company Scoring
- **Technology Analysis**: Assess tech stack compatibility, integration opportunities, and tech gaps
- **Competitive Intelligence**: Identify competitor usage and switching likelihood
- **Growth Assessment**: Evaluate growth trajectory, hiring activity, and momentum
- **Timing Classification**: Categorize as HOT (actively in-market), WARM (showing signals), or COLD (no activity)
- **Enhanced Buying Signals**: Track funding, executive hires, product launches, and expansions

#### Intelligent Prioritization
- **Priority Tiers**: HIGH (score 80+ && hot timing), MEDIUM, LOW
- **Outreach Angles**: AI-generated messaging suggestions based on intelligence
- **Smart Sorting**: Prioritize by tier + score combination

#### Enhanced Output
- **30+ CSV Fields**: Comprehensive data export with all intelligence
- **Detailed Summaries**: Console output with priority and timing distributions
- **Better Visualizations**: Icons and formatting for easy scanning

### 🔧 Technical Improvements

- Enhanced TypeScript types with comprehensive ICP and scoring fields
- Backward-compatible parsers with fallback to basic format
- Robust error handling with detailed logging
- Dynamic filter selection based on ICP intelligence
- Post-filtering for excluded keywords
- Pagination awareness and reporting

### 📊 Data Fields Added

#### ICP Research Output
- `tech` - Customer technology stack
- `integrations` - Integration partners
- `techSignals` - Technology buying signals
- `funding` - Ideal funding stages
- `businessModel` - Target business model
- `revenue` - Revenue ranges
- `geo` - Geographic focus
- `triggers` - Buying triggers
- `salesCycle` - Sales cycle length
- `exclude` - Disqualifiers
- `redFlags` - Red flag indicators
- `competitors` - Main competitors
- `differentiation` - Differentiation points
- `winningSegments` - Winning customer segments

#### Company Scoring Output
- `techMatch` - Technology stack compatibility
- `techGaps` - Missing technologies that product addresses
- `competitor` - Competitor product usage
- `switching` - Switching likelihood assessment
- `growth` - Growth trajectory and indicators
- `timing` - Hot/warm/cold timing classification

#### Prospect Enrichment
- `priorityTier` - High/medium/low priority
- `outreachAngle` - Suggested messaging angle
- `targetWebsite` - Target company website
- `targetIdealTech` - Target's ideal tech stack
- `targetIntegrations` - Target's integrations

### 🚀 Performance

- Execution time: <5 minutes per target company
- API cost: $0.26-$0.51 per run
- Success rate: 90%+ data completeness

### 📝 Documentation

- Created README_ENHANCED.md with comprehensive feature documentation
- Added detailed examples and comparison tables
- Documented all new configuration options
- Provided cost breakdowns and roadmap

## Version 1.0 - Initial Release

### Features

- Basic ICP research (industries, sizes, roles, pain points, value prop)
- Simple Apollo filtering (employee ranges, keywords)
- Basic company scoring (score, reason, signals)
- CSV export with 14 fields
- Error handling and retry logic

### Components

- Perplexity API integration for ICP research and scoring
- OpenAI GPT-4o-mini for filter generation
- Apollo.io organization search
- TypeScript with LangChain framework
- CSV output functionality
