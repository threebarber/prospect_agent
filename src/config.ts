import dotenv from 'dotenv';

dotenv.config();

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  perplexityApiKey: process.env.PERPLEXITY_API_KEY || '',
  apolloApiKey: process.env.APOLLO_API_KEY || '',
  minimumScore: parseInt(process.env.MINIMUM_SCORE || '60'),
  maxCompaniesToScore: parseInt(process.env.MAX_COMPANIES_TO_SCORE || '100'),
  resultsPerPage: parseInt(process.env.RESULTS_PER_PAGE || '100'),
};

export function validateConfig() {
  const missing: string[] = [];

  if (!config.openaiApiKey) missing.push('OPENAI_API_KEY');
  if (!config.perplexityApiKey) missing.push('PERPLEXITY_API_KEY');
  if (!config.apolloApiKey) missing.push('APOLLO_API_KEY');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please copy .env.example to .env and fill in your API keys.'
    );
  }
}
