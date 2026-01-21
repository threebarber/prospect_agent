import {
  SearchDiagnosis,
  AdjustmentStrategy,
  EnhancedApolloFilters,
  QualifiedProspect,
  FilterLearning,
} from '../types.js';

const HIGH_SCORE_THRESHOLD = 60;
const TARGET_HIGH_SCORING_COUNT = 20;

/**
 * Analyzes search results quality and provides diagnostic recommendations
 */
export function diagnoseSearchResults(
  totalResults: number,
  scoredProspects: QualifiedProspect[],
  currentFilters: EnhancedApolloFilters
): SearchDiagnosis {
  const scoredResults = scoredProspects.length;
  const highScoringCount = scoredProspects.filter(
    (p) => p.prospectScore >= HIGH_SCORE_THRESHOLD
  ).length;

  const averageScore =
    scoredResults > 0
      ? Math.round(
          scoredProspects.reduce((sum, p) => sum + p.prospectScore, 0) / scoredResults
        )
      : 0;

  // Diagnose the issue
  let issue: SearchDiagnosis['issue'] = 'none';
  let recommendation = '';
  let adjustmentStrategy: AdjustmentStrategy = 'none';

  // Sufficient high-scoring prospects found
  if (highScoringCount >= TARGET_HIGH_SCORING_COUNT) {
    issue = 'none';
    recommendation = `Success! Found ${highScoringCount} high-scoring prospects (>=${HIGH_SCORE_THRESHOLD}).`;
    adjustmentStrategy = 'none';
  }
  // Few results returned (quantity issue)
  else if (totalResults < 10) {
    issue = 'quantity';
    recommendation = `Only ${totalResults} companies returned. Need to broaden search filters to find more prospects.`;
    adjustmentStrategy = determineQuantityAdjustment(currentFilters);
  }
  // Many results but low scores (quality issue)
  else if (totalResults >= 10 && averageScore < 50) {
    issue = 'quality';
    recommendation = `Found ${totalResults} companies but average score is ${averageScore}. Need to refine filters for better ICP match.`;
    adjustmentStrategy = determineQualityAdjustment(currentFilters, scoredProspects);
  }
  // Moderate results with moderate scores (both issues)
  else if (highScoringCount < TARGET_HIGH_SCORING_COUNT) {
    issue = 'both';
    recommendation = `Found ${totalResults} companies with ${highScoringCount} high scorers (avg: ${averageScore}). Need to balance quantity and quality.`;
    adjustmentStrategy = determineBalancedAdjustment(currentFilters);
  }

  return {
    issue,
    totalResults,
    scoredResults,
    highScoringCount,
    averageScore,
    recommendation,
    adjustmentStrategy,
  };
}

/**
 * Determines best strategy when facing quantity issues (too few results)
 * Priority: Relax most restrictive filters first
 */
function determineQuantityAdjustment(filters: EnhancedApolloFilters): AdjustmentStrategy {
  // Funding stage filters are often the most restrictive
  if (
    filters.organization_latest_funding_stage_cd &&
    filters.organization_latest_funding_stage_cd.length > 0 &&
    filters.organization_latest_funding_stage_cd.length <= 2
  ) {
    return 'relax_funding_stage';
  }

  // Technology requirements drastically reduce results
  if (filters.organization_technologies && filters.organization_technologies.length > 0) {
    return 'reduce_tech_requirements';
  }

  // Revenue constraints may be too strict
  if (filters.revenue_range && filters.revenue_range.length > 0 && filters.revenue_range.length <= 2) {
    return 'reduce_revenue_constraints';
  }

  // Employee range too narrow
  if (filters.organization_num_employees_ranges.length <= 1) {
    return 'broaden_employee_range';
  }

  // Keywords too specific
  if (filters.q_organization_keyword_tags.length > 5) {
    return 'expand_keywords';
  }

  return 'remove_strictest_filter';
}

/**
 * Determines best strategy when facing quality issues (low-scoring results)
 * This is trickier - we need to make filters MORE specific, not less
 */
function determineQualityAdjustment(
  filters: EnhancedApolloFilters,
  prospects: QualifiedProspect[]
): AdjustmentStrategy {
  // Analyze what's causing poor scores
  const lowScorers = prospects.filter((p) => p.prospectScore < 50);

  // Check if tech mismatch is common
  const techMismatches = lowScorers.filter(
    (p) => p.prospectTechGaps && p.prospectTechGaps !== 'unknown' && p.prospectTechGaps.length > 10
  ).length;

  // If tech is a common issue and we're not filtering on it, add tech filters
  if (
    techMismatches > lowScorers.length * 0.5 &&
    (!filters.organization_technologies || filters.organization_technologies.length === 0)
  ) {
    return 'reduce_tech_requirements'; // Paradoxically, we want to add tech filters
  }

  // If keywords are too broad, make them more specific
  if (filters.q_organization_keyword_tags.length <= 3) {
    return 'expand_keywords'; // Add more specific keywords
  }

  // Default: remove least effective filter
  return 'remove_strictest_filter';
}

/**
 * Determines balanced strategy when both quantity and quality need improvement
 */
function determineBalancedAdjustment(filters: EnhancedApolloFilters): AdjustmentStrategy {
  // Start by broadening employee ranges (safest, most reliable filter)
  if (filters.organization_num_employees_ranges.length <= 2) {
    return 'broaden_employee_range';
  }

  // Then relax funding if present
  if (
    filters.organization_latest_funding_stage_cd &&
    filters.organization_latest_funding_stage_cd.length > 0
  ) {
    return 'relax_funding_stage';
  }

  // Reduce keyword specificity
  if (filters.q_organization_keyword_tags.length > 5) {
    return 'expand_keywords';
  }

  return 'remove_strictest_filter';
}

/**
 * Known filter effectiveness heuristics based on Apollo API behavior
 */
export const FILTER_LEARNING_HEURISTICS: FilterLearning[] = [
  {
    filterType: 'organization_num_employees_ranges',
    effectivenessScore: 95,
    notes: 'Most reliable filter. Apollo has good employee data. Safe to use and adjust.',
  },
  {
    filterType: 'q_organization_keyword_tags',
    effectivenessScore: 85,
    notes: 'High precision when keywords are well-chosen. Start specific, broaden if needed.',
  },
  {
    filterType: 'organization_locations',
    effectivenessScore: 90,
    notes: 'Very reliable geographic filtering. Widely supported by Apollo data.',
  },
  {
    filterType: 'organization_latest_funding_stage_cd',
    effectivenessScore: 40,
    notes:
      'OFTEN OVER-CONSTRAINS! Many companies lack funding data. Use sparingly or broaden stages.',
  },
  {
    filterType: 'organization_technologies',
    effectivenessScore: 50,
    notes:
      'High precision but LOW RECALL. Drastically reduces volume. Use only for highly technical ICPs.',
  },
  {
    filterType: 'revenue_range',
    effectivenessScore: 45,
    notes: 'Sparse data in Apollo. Many companies missing revenue info. Often needs post-filtering.',
  },
  {
    filterType: 'organization_latest_funding_date_range',
    effectivenessScore: 35,
    notes: 'Very restrictive. Only use for timing-sensitive ICPs (recent funding signals).',
  },
  {
    filterType: 'founded_year_range',
    effectivenessScore: 70,
    notes: 'Moderately effective for age-based targeting. Good data coverage.',
  },
  {
    filterType: 'excluded_keywords',
    effectivenessScore: 60,
    notes: 'Useful for filtering out unwanted segments. Post-filter only on free plan.',
  },
];

/**
 * Gets learning insights for a specific filter type
 */
export function getFilterLearning(filterType: keyof EnhancedApolloFilters): FilterLearning | undefined {
  return FILTER_LEARNING_HEURISTICS.find((h) => h.filterType === filterType);
}

/**
 * Displays diagnostic summary to console
 */
export function displayDiagnosis(diagnosis: SearchDiagnosis, iteration: number): void {
  console.log('\n' + '='.repeat(80));
  console.log(`🔍 SEARCH ITERATION ${iteration} - QUALITY ANALYSIS`);
  console.log('='.repeat(80));
  console.log(`📊 Results: ${diagnosis.totalResults} companies found`);
  console.log(`🎯 Scored: ${diagnosis.scoredResults} companies`);
  console.log(`⭐ High Scorers (>=${HIGH_SCORE_THRESHOLD}): ${diagnosis.highScoringCount} companies`);
  console.log(`📈 Average Score: ${diagnosis.averageScore}/100`);
  console.log(`\n🔎 Diagnosis: ${diagnosis.issue.toUpperCase()} issue detected`);
  console.log(`💡 ${diagnosis.recommendation}`);
  console.log(`🔧 Strategy: ${diagnosis.adjustmentStrategy.replace(/_/g, ' ').toUpperCase()}`);
  console.log('='.repeat(80) + '\n');
}
