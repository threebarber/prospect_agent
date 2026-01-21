import { config } from './config.js';
import { researchICP } from './tools/perplexity.js';
import { generateApolloFilters } from './tools/openai.js';
import { searchOrganizations } from './tools/apollo.js';
import { scoreCompaniesWithOpenAI } from './tools/scoring.js';
import { parseICPResponse } from './utils/parsers.js';
import {
  QualifiedProspect,
  ApolloOrganization,
  EnhancedICPData,
  SearchIteration,
  EnhancedApolloFilters,
} from './types.js';
import { diagnoseSearchResults, displayDiagnosis, FILTER_LEARNING_HEURISTICS } from './utils/diagnostics.js';
import { applyFilterAdjustment, describeAdjustment } from './utils/filterAdjustment.js';

export class LeadGenAgent {
  private readonly MAX_ITERATIONS = 5;
  private readonly TARGET_HIGH_SCORING_COUNT = 20;
  private readonly HIGH_SCORE_THRESHOLD = 60;

  async run(companyUrl: string, companyName?: string): Promise<QualifiedProspect[]> {
    console.log(`\n🚀 Starting AI-powered lead generation with self-improvement loop for: ${companyUrl}\n`);

    // Display learning heuristics
    this.displayLearningHeuristics();

    // Step 1: Enhanced ICP Research
    console.log('\n📊 Step 1/5: Researching comprehensive target company ICP...');
    const name = companyName || this.extractCompanyName(companyUrl);
    const icpResponse = await researchICP(companyUrl, name);
    console.log(`✓ ICP research complete\n`);

    const icp = parseICPResponse(icpResponse);
    this.displayICPSummary(icp);

    // Step 2: Generate Initial Apollo Filters
    console.log('\n🎯 Step 2/5: Generating intelligent Apollo search filters...');
    let currentFilters = await generateApolloFilters(icp);
    this.displayFiltersSummary(currentFilters);

    // Step 3-5: Iterative Search with Self-Improvement
    console.log('\n🔄 Step 3/5: Beginning iterative search with quality analysis...\n');

    const iterations: SearchIteration[] = [];
    let bestProspects: QualifiedProspect[] = [];
    let shouldContinue = true;
    const seenCompanyIds = new Set<string>(); // Track companies across iterations
    let currentPage = 1; // Track pagination across iterations with same filters
    let consecutiveEmptyResults = 0; // Track how many times we get 0 new companies

    for (let i = 0; i < this.MAX_ITERATIONS && shouldContinue; i++) {
      const iterationNum = i + 1;
      console.log(`\n${'='.repeat(80)}`);
      console.log(`🔍 SEARCH ITERATION ${iterationNum}/${this.MAX_ITERATIONS}`);
      console.log('='.repeat(80));

      // Search Apollo (use next page if filters haven't changed, otherwise reset to page 1)
      console.log(`\n📡 Searching Apollo API (page ${currentPage})...`);
      const allOrganizations = await searchOrganizations(currentFilters, currentPage);

      // Filter out companies we've already seen in previous iterations
      const organizations = allOrganizations.filter(org => {
        if (seenCompanyIds.has(org.id)) {
          return false;
        }
        seenCompanyIds.add(org.id);
        return true;
      });

      if (organizations.length < allOrganizations.length) {
        const duplicateCount = allOrganizations.length - organizations.length;
        console.log(`  ⚠️  Filtered out ${duplicateCount} duplicate companies from previous iterations`);
      }

      if (organizations.length === 0) {
        consecutiveEmptyResults++;
        console.log(`⚠️  No new organizations found (${allOrganizations.length} total, all duplicates or no results).`);

        // If we got results from Apollo but they're all duplicates, try next page
        if (allOrganizations.length > 0) {
          console.log(`📄 Trying next page (page ${currentPage + 1}) for fresh results...`);
          currentPage++;
          continue;
        }

        // If Apollo returned 0 results and it's first iteration, try to broaden
        if (i === 0) {
          console.log('🔧 Attempting to broaden filters for initial search...');
          const diagnosis = diagnoseSearchResults(0, [], currentFilters);
          const adjustedFilters = applyFilterAdjustment(currentFilters, diagnosis.adjustmentStrategy);
          const changes = describeAdjustment(currentFilters, adjustedFilters, diagnosis.adjustmentStrategy);
          console.log(`\n${changes}\n`);
          currentFilters = adjustedFilters;
          currentPage = 1; // Reset page when changing filters
          continue;
        }

        // If we've had 2+ consecutive empty results, stop trying
        if (consecutiveEmptyResults >= 2) {
          console.log('⚠️  No more new companies available. Stopping iteration.');
          break;
        }

        // For first empty result, try broadening filters before giving up
        console.log('⚠️  No results found. Will try adjusting filters...');
        const diagnosis = diagnoseSearchResults(0, [], currentFilters);
        const adjustedFilters = applyFilterAdjustment(currentFilters, diagnosis.adjustmentStrategy);
        const changes = describeAdjustment(currentFilters, adjustedFilters, diagnosis.adjustmentStrategy);
        console.log(`\n${changes}\n`);
        currentFilters = adjustedFilters;
        currentPage = 1; // Reset page when changing filters
        continue;
      }

      // Reset consecutive empty counter when we get results
      consecutiveEmptyResults = 0;

      console.log(`✓ Found ${organizations.length} new companies\n`);

      // Score companies
      console.log('🎯 Step 4/5: Scoring companies with comprehensive intelligence...');
      const maxToScore = Math.min(organizations.length, config.maxCompaniesToScore);
      console.log(`Scoring ${maxToScore} companies (this may take a few minutes)...\n`);

      const scoredCompanies = await this.scoreCompaniesEnhanced(
        organizations.slice(0, maxToScore),
        icp,
        name,
        companyUrl
      );

      console.log(`\n✓ Scored ${scoredCompanies.length} companies`);

      // Filter qualified prospects
      const qualifiedProspects = scoredCompanies.filter(
        (company) => company.prospectScore >= config.minimumScore
      );

      // Enrich prospects
      const enrichedProspects = this.enrichProspects(qualifiedProspects, icp, name, companyUrl);

      // Track iteration
      const highScoringCount = enrichedProspects.filter(
        (p) => p.prospectScore >= this.HIGH_SCORE_THRESHOLD
      ).length;

      const averageScore =
        enrichedProspects.length > 0
          ? Math.round(
              enrichedProspects.reduce((sum, p) => sum + p.prospectScore, 0) / enrichedProspects.length
            )
          : 0;

      iterations.push({
        iteration: iterationNum,
        filters: currentFilters,
        totalResults: organizations.length,
        scoredResults: scoredCompanies.length,
        highScoringCount,
        averageScore,
      });

      // Accumulate prospects across iterations (we're filtering duplicates above)
      bestProspects = [...bestProspects, ...enrichedProspects];

      // Diagnose results quality based on cumulative prospects
      const cumulativeHighScoringCount = bestProspects.filter(
        (p) => p.prospectScore >= this.HIGH_SCORE_THRESHOLD
      ).length;

      const diagnosis = diagnoseSearchResults(organizations.length, enrichedProspects, currentFilters);
      displayDiagnosis(diagnosis, iterationNum);

      console.log(`\n📈 Cumulative Progress: ${bestProspects.length} total prospects, ${cumulativeHighScoringCount} high-scorers (>=${this.HIGH_SCORE_THRESHOLD})`);

      // Check if we've met our goal (based on cumulative count)
      if (cumulativeHighScoringCount >= this.TARGET_HIGH_SCORING_COUNT) {
        console.log(`\n🎉 Success! Found ${cumulativeHighScoringCount} high-scoring prospects (>=${this.HIGH_SCORE_THRESHOLD})`);
        console.log(`✓ Target achieved in ${iterationNum} iteration(s)\n`);
        shouldContinue = false;
        break;
      }

      // Check if we should iterate again
      if (i < this.MAX_ITERATIONS - 1) {
        // Decide: adjust filters or try next page?
        // PREFER PAGINATION: If quality is decent (avg >= 60), just fetch more pages
        if (averageScore >= 60) {
          console.log(`\n📄 Quality is good (avg: ${averageScore}). Fetching page ${currentPage + 1} for more prospects...\n`);
          currentPage++;
        }
        // If quality is acceptable (avg >= 50) and we got some results, try pagination first
        else if (averageScore >= 50 && organizations.length >= 3) {
          console.log(`\n📄 Quality is acceptable (avg: ${averageScore}). Fetching page ${currentPage + 1} for more prospects...\n`);
          currentPage++;
        }
        // Only adjust filters if quality is poor (avg < 50) OR we got very few results
        else {
          console.log(`\n🔧 Iteration ${iterationNum} - Low quality (avg: ${averageScore}) or insufficient results. Adjusting filters...\n`);

          // Apply adjustment strategy
          const adjustedFilters = applyFilterAdjustment(currentFilters, diagnosis.adjustmentStrategy);
          const changes = describeAdjustment(currentFilters, adjustedFilters, diagnosis.adjustmentStrategy);

          console.log(`📝 Filter Adjustments:`);
          console.log(changes);
          console.log('');

          // Track reason for adjustment
          iterations[iterations.length - 1].adjustmentReason = diagnosis.recommendation;
          currentFilters = adjustedFilters;
          currentPage = 1; // Reset to page 1 when changing filters
        }
      }
    }

    // Step 5: Final Summary
    console.log('\n' + '='.repeat(80));
    console.log('📊 FINAL RESULTS SUMMARY');
    console.log('='.repeat(80));
    this.displayIterationSummary(iterations);

    const finalHighScoringCount = bestProspects.filter(
      (p) => p.prospectScore >= this.HIGH_SCORE_THRESHOLD
    ).length;

    console.log(`\n✅ Final Output:`);
    console.log(`   Total Qualified Prospects: ${bestProspects.length} (score >= ${config.minimumScore})`);
    console.log(`   High-Scoring Prospects: ${finalHighScoringCount} (score >= ${this.HIGH_SCORE_THRESHOLD})`);
    console.log(`   Iterations Used: ${iterations.length}/${this.MAX_ITERATIONS}`);
    console.log('='.repeat(80) + '\n');

    return bestProspects;
  }

  private displayLearningHeuristics(): void {
    console.log('\n📚 Filter Effectiveness Heuristics (Apollo API):');
    console.log('─'.repeat(80));

    const topHeuristics = FILTER_LEARNING_HEURISTICS.slice(0, 5).sort(
      (a, b) => b.effectivenessScore - a.effectivenessScore
    );

    topHeuristics.forEach((h) => {
      const effectiveness = h.effectivenessScore >= 80 ? '✅' : h.effectivenessScore >= 60 ? '⚠️' : '❌';
      console.log(`  ${effectiveness} ${h.filterType.replace(/_/g, ' ')}: ${h.notes}`);
    });

    console.log('─'.repeat(80));
  }

  private displayIterationSummary(iterations: SearchIteration[]): void {
    console.log('\nIteration History:');
    console.log('─'.repeat(80));

    iterations.forEach((iter) => {
      console.log(`\n  Iteration ${iter.iteration}:`);
      console.log(`    Results: ${iter.totalResults} found, ${iter.scoredResults} scored`);
      console.log(`    High Scorers: ${iter.highScoringCount} companies (>=${this.HIGH_SCORE_THRESHOLD})`);
      console.log(`    Average Score: ${iter.averageScore}/100`);

      if (iter.adjustmentReason) {
        console.log(`    Adjustment: ${iter.adjustmentReason}`);
      }
    });

    console.log('\n' + '─'.repeat(80));
  }

  private displayICPSummary(icp: EnhancedICPData) {
    console.log('📋 Parsed ICP:');
    console.log(`  Core:`);
    console.log(`    - Industries: ${icp.industries}`);
    console.log(`    - Sizes: ${icp.sizes}`);
    console.log(`    - Roles: ${icp.roles}`);
    console.log(`    - Pain Points: ${icp.painPoints}`);
    console.log(`    - Value Prop: ${icp.valueProp}`);

    if (icp.tech || icp.integrations || icp.techSignals) {
      console.log(`  Technology Intelligence:`);
      if (icp.tech) console.log(`    - Customer Tech Stack: ${icp.tech}`);
      if (icp.integrations) console.log(`    - Integrations: ${icp.integrations}`);
      if (icp.techSignals) console.log(`    - Tech Signals: ${icp.techSignals}`);
    }

    if (icp.funding || icp.businessModel || icp.revenue || icp.geo) {
      console.log(`  Firmographic Signals:`);
      if (icp.funding) console.log(`    - Ideal Funding: ${icp.funding}`);
      if (icp.businessModel) console.log(`    - Business Model: ${icp.businessModel}`);
      if (icp.revenue) console.log(`    - Revenue Ranges: ${icp.revenue}`);
      if (icp.geo) console.log(`    - Geographic Focus: ${icp.geo}`);
    }

    if (icp.triggers || icp.salesCycle) {
      console.log(`  Behavioral & Timing:`);
      if (icp.triggers) console.log(`    - Buying Triggers: ${icp.triggers}`);
      if (icp.salesCycle) console.log(`    - Sales Cycle: ${icp.salesCycle}`);
    }

    if (icp.exclude || icp.redFlags) {
      console.log(`  Disqualifiers:`);
      if (icp.exclude) console.log(`    - Exclude: ${icp.exclude}`);
      if (icp.redFlags) console.log(`    - Red Flags: ${icp.redFlags}`);
    }

    if (icp.competitors || icp.differentiation) {
      console.log(`  Competitive Context:`);
      if (icp.competitors) console.log(`    - Competitors: ${icp.competitors}`);
      if (icp.differentiation) console.log(`    - Differentiation: ${icp.differentiation}`);
    }
  }

  private displayFiltersSummary(filters: any) {
    console.log(`✓ Filters generated:`);
    console.log(`  Basic:`);
    console.log(`    - Employee ranges: ${filters.organization_num_employees_ranges.join(', ')}`);
    console.log(`    - Keywords: ${filters.q_organization_keyword_tags.join(', ')}`);
    console.log(`    - Locations: ${filters.organization_locations.join(', ')}`);

    if (filters.organization_latest_funding_stage_cd) {
      console.log(`  Funding: ${filters.organization_latest_funding_stage_cd.join(', ')}`);
    }
    if (filters.revenue_range) {
      console.log(`  Revenue: ${filters.revenue_range.join(', ')}`);
    }
    if (filters.organization_technologies) {
      console.log(`  Technologies: ${filters.organization_technologies.join(', ')}`);
    }
    if (filters.excluded_keywords) {
      console.log(`  Excluded: ${filters.excluded_keywords.join(', ')}`);
    }
  }

  private async scoreCompaniesEnhanced(
    organizations: ApolloOrganization[],
    icp: EnhancedICPData,
    targetCompanyName: string,
    targetCompanyUrl: string
  ): Promise<
    Array<
      ApolloOrganization & {
        prospectScore: number;
        prospectFitReason: string;
        prospectBuyingSignals: string;
        prospectTechStack?: string;
        prospectTechGaps?: string;
        prospectCompetitorUsage?: string;
        prospectSwitchingLikelihood?: string;
        prospectGrowthTrajectory?: string;
        prospectTiming?: string;
      }
    >
  > {
    console.log(`  Batch scoring ${organizations.length} companies with OpenAI...`);

    try {
      // Score all companies in a single batch call
      const scoreMap = await scoreCompaniesWithOpenAI(organizations, icp, targetCompanyName);

      // Map scores back to organizations
      const results = organizations.map((org) => {
        const score = scoreMap.get(org.name);

        if (score) {
          console.log(`  ✓ ${org.name}: ${score.score}/100 | Timing: ${score.timing} | Growth: ${score.growth}`);
          console.log(`    ${score.reason}`);

          return {
            ...org,
            prospectScore: score.score,
            prospectFitReason: score.reason,
            prospectBuyingSignals: score.signals,
            prospectTechStack: score.techMatch,
            prospectTechGaps: score.techGaps,
            prospectCompetitorUsage: score.competitor,
            prospectSwitchingLikelihood: score.switching,
            prospectGrowthTrajectory: score.growth,
            prospectTiming: score.timing,
          };
        } else {
          console.warn(`  ⚠️  No score found for ${org.name}, skipping...`);
          return null;
        }
      }).filter((result): result is NonNullable<typeof result> => result !== null);

      console.log(`\n  ✓ Successfully scored ${results.length}/${organizations.length} companies`);
      return results;

    } catch (error) {
      console.error(`  ✗ Batch scoring error: ${error instanceof Error ? error.message : String(error)}`);
      throw error;
    }
  }

  private enrichProspects(
    scoredCompanies: any[],
    icp: EnhancedICPData,
    targetCompanyName: string,
    targetCompanyUrl: string
  ): QualifiedProspect[] {
    return scoredCompanies.map((prospect) => {
      // Determine priority tier based on score + timing
      let priorityTier = 'medium';
      if (prospect.prospectScore >= 80 && prospect.prospectTiming === 'hot') {
        priorityTier = 'high';
      } else if (prospect.prospectScore < 70 || prospect.prospectTiming === 'cold') {
        priorityTier = 'low';
      }

      // Generate outreach angle
      const outreachAngle = this.generateOutreachAngle(prospect, icp);

      return {
        ...prospect,
        targetCompany: targetCompanyName,
        targetWebsite: targetCompanyUrl,
        targetValueProp: icp.valueProp,
        targetPainPoints: icp.painPoints,
        targetBuyerRoles: icp.roles,
        targetIdealTech: icp.tech,
        targetIntegrations: icp.integrations,
        priorityTier,
        outreachAngle,
      };
    });
  }

  private generateOutreachAngle(prospect: any, icp: EnhancedICPData): string {
    const angles = [];

    // Tech gap angle
    if (prospect.prospectTechGaps && prospect.prospectTechGaps !== 'unknown') {
      angles.push(`Address tech gaps: ${prospect.prospectTechGaps}`);
    }

    // Buying signal angle
    if (prospect.prospectBuyingSignals && prospect.prospectBuyingSignals !== 'none found') {
      angles.push(`Leverage recent signals: ${prospect.prospectBuyingSignals.substring(0, 100)}`);
    }

    // Competitor displacement angle
    if (prospect.prospectCompetitorUsage && prospect.prospectCompetitorUsage !== 'none detected') {
      angles.push(`Competitive replacement for ${prospect.prospectCompetitorUsage}`);
    }

    // Pain point angle
    if (icp.painPoints) {
      const painPoints = icp.painPoints.split(',')[0]; // Use first pain point
      angles.push(`Solve pain point: ${painPoints}`);
    }

    return angles.length > 0 ? angles[0] : 'General value proposition alignment';
  }

  private extractCompanyName(url: string): string {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.replace('www.', '');
      const parts = hostname.split('.');
      return parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    } catch {
      return 'Unknown Company';
    }
  }
}
