import axios from 'axios';
import { config } from '../config.js';
import { EnhancedApolloFilters, ApolloOrganization } from '../types.js';

// Free plan endpoint
const APOLLO_ORGANIZATIONS_URL = 'https://api.apollo.io/v1/organizations/search';

export async function searchOrganizationsEnhanced(
  filters: EnhancedApolloFilters,
  page: number = 1
): Promise<ApolloOrganization[]> {
  try {
    // Build the request body with correct Apollo API parameter names
    const requestBody: any = {
      page,
      per_page: config.resultsPerPage,
      organization_locations: filters.organization_locations,
      q_organization_keyword_tags: filters.q_organization_keyword_tags,
      organization_num_employees_ranges: filters.organization_num_employees_ranges,
    };

    // Track which advanced filters we're using
    const advancedFilters: string[] = [];

    // Funding stage filter (supported by API)
    if (filters.organization_latest_funding_stage_cd && filters.organization_latest_funding_stage_cd.length > 0) {
      requestBody.organization_latest_funding_stage_cd = filters.organization_latest_funding_stage_cd;
      advancedFilters.push('funding_stage');
    }

    // Funding date range (supported by API - uses min/max format)
    if (filters.organization_latest_funding_date_range) {
      requestBody['latest_funding_date_range[min]'] = filters.organization_latest_funding_date_range.min;
      requestBody['latest_funding_date_range[max]'] = filters.organization_latest_funding_date_range.max;
      advancedFilters.push('funding_date');
    }

    // Revenue range (supported by API - uses min/max integers, not array)
    if (filters.revenue_range && filters.revenue_range.length > 0) {
      // Convert revenue range strings to min/max integers
      const revenueRanges = parseRevenueRanges(filters.revenue_range);
      if (revenueRanges) {
        requestBody['revenue_range[min]'] = revenueRanges.min;
        requestBody['revenue_range[max]'] = revenueRanges.max;
        advancedFilters.push('revenue');
      } else {
        console.log(`  Note: Revenue filter (${filters.revenue_range.join(', ')}) will be applied post-fetch`);
      }
    }

    // Technology filters - Apollo uses technology UIDs, not names
    // Since we don't have the UID mapping, we'll filter post-fetch
    if (filters.organization_technologies && filters.organization_technologies.length > 0) {
      console.log(`  Note: Technology filter (${filters.organization_technologies.join(', ')}) will be applied post-fetch (requires technology UIDs)`);
    }

    // Note about excluded keywords (will be filtered post-fetch)
    if (filters.excluded_keywords && filters.excluded_keywords.length > 0) {
      console.log(`  Note: Will filter out companies with keywords: ${filters.excluded_keywords.join(', ')}`);
    }

    if (advancedFilters.length > 0) {
      console.log(`  Using advanced filters: ${advancedFilters.join(', ')}`);
    }

    const response = await axios.post(APOLLO_ORGANIZATIONS_URL, requestBody, {
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': config.apolloApiKey,
      },
    });

    let organizations: ApolloOrganization[] = response.data.organizations || [];
    const originalCount = organizations.length;

    // Post-filter for excluded keywords if specified
    if (filters.excluded_keywords && filters.excluded_keywords.length > 0) {
      const excludeLower = filters.excluded_keywords.map((k) => k.toLowerCase());

      organizations = organizations.filter((org) => {
        const orgKeywords = (org.keywords || []).map((k) => k.toLowerCase());
        const hasExcluded = excludeLower.some((excluded) =>
          orgKeywords.some((keyword) => keyword.includes(excluded))
        );
        return !hasExcluded;
      });

      const keywordFilteredCount = originalCount - organizations.length;
      if (keywordFilteredCount > 0) {
        console.log(`  Filtered out ${keywordFilteredCount} companies with excluded keywords`);
      }
    }

    // Post-filter for revenue if we couldn't use API filter
    if (filters.revenue_range && filters.revenue_range.length > 0 && !advancedFilters.includes('revenue')) {
      const beforeRevFilter = organizations.length;
      organizations = organizations.filter((org) => {
        if (!org.organization_revenue_printed) return true; // Keep if no revenue data

        const revenue = org.organization_revenue_printed.toLowerCase();
        // Check if revenue matches any of the specified ranges
        return filters.revenue_range!.some((range) => {
          const rangeLower = range.toLowerCase().replace(/\s+/g, '');
          const revenueLower = revenue.replace(/\s+/g, '');
          return revenueLower.includes(rangeLower) || rangeLower.includes(revenueLower);
        });
      });

      const revFilteredCount = beforeRevFilter - organizations.length;
      if (revFilteredCount > 0) {
        console.log(`  Filtered out ${revFilteredCount} companies not matching revenue ranges`);
      }
    }

    // Post-filter for technologies if specified
    if (filters.organization_technologies && filters.organization_technologies.length > 0) {
      const beforeTechFilter = organizations.length;
      const techLower = filters.organization_technologies.map((t) => t.toLowerCase());

      organizations = organizations.filter((org) => {
        const orgKeywords = (org.keywords || []).map((k) => k.toLowerCase());
        // Check if any of the desired technologies appear in keywords
        return techLower.some((tech) =>
          orgKeywords.some((keyword) => keyword.includes(tech))
        );
      });

      const techFilteredCount = beforeTechFilter - organizations.length;
      if (techFilteredCount > 0) {
        console.log(`  Filtered out ${techFilteredCount} companies not using target technologies`);
      }
    }

    // Log pagination info
    if (response.data.pagination) {
      const { total_entries, total_pages, page } = response.data.pagination;
      console.log(
        `  Apollo returned ${organizations.length} companies after filtering (page ${page} of ${total_pages}, ${total_entries} total available)`
      );
    }

    return organizations;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // Log the full error response for debugging
      console.error('  Apollo API Error Details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
      });

      throw new Error(
        `Apollo API error: ${error.response?.data?.error || error.response?.data?.message || error.message}`
      );
    }
    throw error;
  }
}

// Helper function to parse revenue ranges into min/max integers
function parseRevenueRanges(ranges: string[]): { min: number; max: number } | null {
  // Map revenue range strings to numbers
  const revenueMap: Record<string, number> = {
    '<1M': 0,
    '1M-10M': 1000000,
    '10M-50M': 10000000,
    '50M-100M': 50000000,
    '100M-250M': 100000000,
    '250M-500M': 250000000,
    '500M-1B': 500000000,
    '1B-10B': 1000000000,
    '10B+': 10000000000,
  };

  const revenueMaxMap: Record<string, number> = {
    '<1M': 999999,
    '1M-10M': 9999999,
    '10M-50M': 49999999,
    '50M-100M': 99999999,
    '100M-250M': 249999999,
    '250M-500M': 499999999,
    '500M-1B': 999999999,
    '1B-10B': 9999999999,
    '10B+': 999999999999,
  };

  try {
    const mins = ranges.map((r) => revenueMap[r]).filter((v) => v !== undefined);
    const maxs = ranges.map((r) => revenueMaxMap[r]).filter((v) => v !== undefined);

    if (mins.length === 0 || maxs.length === 0) {
      return null;
    }

    return {
      min: Math.min(...mins),
      max: Math.max(...maxs),
    };
  } catch (error) {
    return null;
  }
}

// Legacy export for backward compatibility
export const searchOrganizations = searchOrganizationsEnhanced;
