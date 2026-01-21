import { EnhancedApolloFilters, AdjustmentStrategy } from '../types.js';

/**
 * Applies an adjustment strategy to filters to improve search results
 */
export function applyFilterAdjustment(
  currentFilters: EnhancedApolloFilters,
  strategy: AdjustmentStrategy
): EnhancedApolloFilters {
  const adjusted = { ...currentFilters };

  switch (strategy) {
    case 'broaden_employee_range':
      adjusted.organization_num_employees_ranges = broadenEmployeeRange(
        currentFilters.organization_num_employees_ranges
      );
      break;

    case 'relax_funding_stage':
      adjusted.organization_latest_funding_stage_cd = relaxFundingStage(
        currentFilters.organization_latest_funding_stage_cd
      );
      break;

    case 'reduce_tech_requirements':
      adjusted.organization_technologies = reduceTechRequirements(
        currentFilters.organization_technologies
      );
      break;

    case 'expand_keywords':
      adjusted.q_organization_keyword_tags = expandKeywords(
        currentFilters.q_organization_keyword_tags
      );
      break;

    case 'reduce_revenue_constraints':
      adjusted.revenue_range = reduceRevenueConstraints(currentFilters.revenue_range);
      break;

    case 'remove_strictest_filter':
      return removeStrictestFilter(currentFilters);

    case 'none':
      return adjusted;
  }

  return adjusted;
}

/**
 * Broadens employee range by adding adjacent ranges
 */
function broadenEmployeeRange(ranges: string[]): string[] {
  const allRanges = ['1,10', '11,50', '51,200', '201,500', '501,1000', '1001,5000', '5001,10000', '10001+'];

  if (!ranges || ranges.length === 0) {
    return ['51,200', '201,500', '501,1000']; // Default medium ranges
  }

  // If already using all ranges, no change
  if (ranges.length >= allRanges.length - 1) {
    return ranges;
  }

  // Add one adjacent range on each side
  const currentIndices = ranges.map((r) => allRanges.indexOf(r)).filter((i) => i !== -1);
  const minIdx = Math.min(...currentIndices);
  const maxIdx = Math.max(...currentIndices);

  const expanded = new Set(ranges);

  // Add lower range if possible
  if (minIdx > 0) {
    expanded.add(allRanges[minIdx - 1]);
  }

  // Add upper range if possible
  if (maxIdx < allRanges.length - 1) {
    expanded.add(allRanges[maxIdx + 1]);
  }

  return Array.from(expanded);
}

/**
 * Relaxes funding stage requirements by adding more stages
 */
function relaxFundingStage(stages?: string[]): string[] | undefined {
  if (!stages || stages.length === 0) {
    return undefined; // Remove filter entirely
  }

  const allStages = ['seed', 'series_a', 'series_b', 'series_c', 'series_d', 'series_e', 'private_equity'];

  // If already using many stages, remove filter
  if (stages.length >= 5) {
    return undefined;
  }

  // Add adjacent stages
  const expanded = new Set(stages);

  stages.forEach((stage) => {
    const idx = allStages.indexOf(stage);
    if (idx > 0) expanded.add(allStages[idx - 1]);
    if (idx < allStages.length - 1) expanded.add(allStages[idx + 1]);
  });

  return Array.from(expanded);
}

/**
 * Reduces technology requirements by removing some or removing filter entirely
 */
function reduceTechRequirements(techs?: string[]): string[] | undefined {
  if (!techs || techs.length === 0) {
    return undefined;
  }

  // If only 1-2 techs, remove filter entirely
  if (techs.length <= 2) {
    return undefined;
  }

  // Remove half the technologies (keep most important ones - first half)
  return techs.slice(0, Math.ceil(techs.length / 2));
}

/**
 * Expands keywords by reducing specificity
 */
function expandKeywords(keywords: string[]): string[] {
  if (!keywords || keywords.length === 0) {
    return [];
  }

  // If already using few keywords, keep them but make them broader
  if (keywords.length <= 3) {
    // Extract core terms (remove qualifiers like "enterprise", "cloud-based", etc.)
    return keywords.map((kw) => {
      const parts = kw.split(' ');
      // Take the most important word (usually last for compound terms)
      return parts[parts.length - 1];
    });
  }

  // Remove the most specific keywords (last 30%)
  const keepCount = Math.ceil(keywords.length * 0.7);
  return keywords.slice(0, keepCount);
}


/**
 * Reduces revenue constraints by broadening ranges
 */
function reduceRevenueConstraints(ranges?: string[]): string[] | undefined {
  if (!ranges || ranges.length === 0) {
    return undefined;
  }

  const allRanges = [
    '<1M',
    '1M-10M',
    '10M-50M',
    '50M-100M',
    '100M-250M',
    '250M-500M',
    '500M-1B',
    '1B-10B',
    '10B+',
  ];

  // If already using many ranges, remove filter
  if (ranges.length >= 6) {
    return undefined;
  }

  // Add adjacent ranges
  const currentIndices = ranges.map((r) => allRanges.indexOf(r)).filter((i) => i !== -1);
  const minIdx = Math.min(...currentIndices);
  const maxIdx = Math.max(...currentIndices);

  const expanded = new Set(ranges);

  if (minIdx > 0) expanded.add(allRanges[minIdx - 1]);
  if (maxIdx < allRanges.length - 1) expanded.add(allRanges[maxIdx + 1]);

  return Array.from(expanded);
}

/**
 * Removes the strictest (most restrictive) filter
 * Priority order: tech > funding > revenue > funding_date > keywords
 */
function removeStrictestFilter(filters: EnhancedApolloFilters): EnhancedApolloFilters {
  const adjusted = { ...filters };

  // Remove in order of restrictiveness
  if (adjusted.organization_technologies && adjusted.organization_technologies.length > 0) {
    adjusted.organization_technologies = undefined;
    return adjusted;
  }

  if (
    adjusted.organization_latest_funding_stage_cd &&
    adjusted.organization_latest_funding_stage_cd.length > 0
  ) {
    adjusted.organization_latest_funding_stage_cd = undefined;
    return adjusted;
  }

  if (adjusted.revenue_range && adjusted.revenue_range.length > 0) {
    adjusted.revenue_range = undefined;
    return adjusted;
  }

  if (adjusted.organization_latest_funding_date_range) {
    adjusted.organization_latest_funding_date_range = undefined;
    return adjusted;
  }

  if (adjusted.q_organization_keyword_tags.length > 3) {
    adjusted.q_organization_keyword_tags = adjusted.q_organization_keyword_tags.slice(0, 3);
    return adjusted;
  }

  // Last resort: broaden employee range
  adjusted.organization_num_employees_ranges = broadenEmployeeRange(
    adjusted.organization_num_employees_ranges
  );

  return adjusted;
}

/**
 * Describes what changed between two filter sets
 */
export function describeAdjustment(
  oldFilters: EnhancedApolloFilters,
  newFilters: EnhancedApolloFilters,
  strategy: AdjustmentStrategy
): string {
  const changes: string[] = [];

  // Employee range
  if (
    JSON.stringify(oldFilters.organization_num_employees_ranges) !==
    JSON.stringify(newFilters.organization_num_employees_ranges)
  ) {
    changes.push(
      `Employee ranges: ${oldFilters.organization_num_employees_ranges.join(', ')} → ${newFilters.organization_num_employees_ranges.join(', ')}`
    );
  }

  // Funding stage
  if (
    JSON.stringify(oldFilters.organization_latest_funding_stage_cd) !==
    JSON.stringify(newFilters.organization_latest_funding_stage_cd)
  ) {
    const oldVal = oldFilters.organization_latest_funding_stage_cd?.join(', ') || 'none';
    const newVal = newFilters.organization_latest_funding_stage_cd?.join(', ') || 'removed';
    changes.push(`Funding stages: ${oldVal} → ${newVal}`);
  }

  // Technologies
  if (
    JSON.stringify(oldFilters.organization_technologies) !==
    JSON.stringify(newFilters.organization_technologies)
  ) {
    const oldVal = oldFilters.organization_technologies?.join(', ') || 'none';
    const newVal = newFilters.organization_technologies?.join(', ') || 'removed';
    changes.push(`Technologies: ${oldVal} → ${newVal}`);
  }

  // Keywords
  if (
    JSON.stringify(oldFilters.q_organization_keyword_tags) !==
    JSON.stringify(newFilters.q_organization_keyword_tags)
  ) {
    changes.push(
      `Keywords: ${oldFilters.q_organization_keyword_tags.length} → ${newFilters.q_organization_keyword_tags.length} terms`
    );
  }

  // Revenue
  if (JSON.stringify(oldFilters.revenue_range) !== JSON.stringify(newFilters.revenue_range)) {
    const oldVal = oldFilters.revenue_range?.join(', ') || 'none';
    const newVal = newFilters.revenue_range?.join(', ') || 'removed';
    changes.push(`Revenue: ${oldVal} → ${newVal}`);
  }

  return changes.length > 0
    ? `Applied "${strategy.replace(/_/g, ' ')}":\n  - ${changes.join('\n  - ')}`
    : 'No changes applied';
}
