#!/usr/bin/env node

import { validateConfig } from './config.js';
import { LeadGenAgent } from './agent.js';
import { saveToCSV, printSummary } from './utils/output.js';

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║               AI Lead Generation Agent                        ║
║         Powered by LangChain, OpenAI, and Perplexity         ║
╚═══════════════════════════════════════════════════════════════╝

Usage:
  npm run dev <company_url> [company_name]

Examples:
  npm run dev https://rippling.com
  npm run dev https://example.com "Example Corp"

The agent will:
  1. Research the target company's ICP
  2. Generate Apollo search filters
  3. Find matching companies
  4. Score each company for ICP fit
  5. Output qualified prospects to CSV

Environment Variables (required):
  OPENAI_API_KEY        - Your OpenAI API key
  PERPLEXITY_API_KEY    - Your Perplexity API key
  APOLLO_API_KEY        - Your Apollo API key

Optional Environment Variables:
  MINIMUM_SCORE         - Minimum score for qualified prospects (default: 60)
  MAX_COMPANIES_TO_SCORE - Maximum companies to score (default: 100)
  RESULTS_PER_PAGE      - Apollo results per page (default: 100)
`);
    process.exit(0);
  }

  try {
    // Validate configuration
    validateConfig();

    const companyUrl = args[0];
    const companyName = args[1];

    // Validate URL
    try {
      new URL(companyUrl);
    } catch {
      console.error(`Error: Invalid URL: ${companyUrl}`);
      process.exit(1);
    }

    // Run agent
    const agent = new LeadGenAgent();
    const prospects = await agent.run(companyUrl, companyName);

    if (prospects.length === 0) {
      console.log('\n⚠️  No qualified prospects found.');
      console.log('Try adjusting the MINIMUM_SCORE or MAX_COMPANIES_TO_SCORE environment variables.\n');
      process.exit(0);
    }

    // Print summary
    printSummary(prospects);

    // Save to CSV
    const outputPath = saveToCSV(prospects);
    console.log(`✅ Results saved to: ${outputPath}\n`);

    console.log(`🎉 Success! Found ${prospects.length} qualified prospects.\n`);
  } catch (error) {
    console.error('\n❌ Error:', error instanceof Error ? error.message : String(error));
    console.error('\nStack trace:', error instanceof Error ? error.stack : '');
    process.exit(1);
  }
}

main();
