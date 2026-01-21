import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { QualifiedProspect } from '../types.js';

export function saveToCSV(prospects: QualifiedProspect[], filename?: string): string {
  // Create output directory if it doesn't exist
  try {
    mkdirSync('output', { recursive: true });
  } catch (error) {
    // Directory already exists
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
  const outputFilename = filename || `leads_${timestamp}.csv`;
  const outputPath = join('output', outputFilename);

  // Enhanced CSV headers with all intelligence fields
  const headers = [
    // Target Company Context
    'Target Company',
    'Target Website',
    'Target Value Prop',
    'Target Pain Points',
    'Target Buyer Roles',
    'Target Ideal Tech',
    'Target Integrations',

    // Prospect Firmographics
    'Prospect Company',
    'Prospect Website',
    'Prospect LinkedIn',
    'Prospect Industry',
    'Prospect Employee Count',
    'Prospect Revenue Range',
    'Prospect City',
    'Prospect State',
    'Prospect Country',
    'Prospect Founded Year',
    'Prospect Public/Private',
    'Prospect Phone',

    // Prospect Intelligence
    'Prospect Score',
    'Priority Tier',
    'Prospect Fit Reason',
    'Prospect Buying Signals',
    'Prospect Tech Stack',
    'Prospect Tech Gaps',
    'Prospect Competitor Usage',
    'Prospect Switching Likelihood',
    'Prospect Growth Trajectory',
    'Prospect Timing',
    'Outreach Angle',
  ];

  // Enhanced CSV rows with all data
  const rows = prospects.map((prospect) => [
    // Target Company Context
    escapeCsvField(prospect.targetCompany),
    escapeCsvField(prospect.targetWebsite || ''),
    escapeCsvField(prospect.targetValueProp),
    escapeCsvField(prospect.targetPainPoints),
    escapeCsvField(prospect.targetBuyerRoles),
    escapeCsvField(prospect.targetIdealTech || ''),
    escapeCsvField(prospect.targetIntegrations || ''),

    // Prospect Firmographics
    escapeCsvField(prospect.name),
    escapeCsvField(prospect.website_url),
    escapeCsvField(prospect.linkedin_url || ''),
    escapeCsvField(prospect.industry || ''),
    prospect.estimated_num_employees?.toString() || '',
    escapeCsvField(prospect.organization_revenue_printed || ''),
    escapeCsvField(prospect.city || ''),
    escapeCsvField(prospect.state || ''),
    escapeCsvField(prospect.country || ''),
    prospect.founded_year?.toString() || '',
    escapeCsvField(prospect.publicly_traded_symbol || 'private'),
    escapeCsvField(prospect.phone || ''),

    // Prospect Intelligence
    prospect.prospectScore.toString(),
    escapeCsvField(prospect.priorityTier || 'medium'),
    escapeCsvField(prospect.prospectFitReason),
    escapeCsvField(prospect.prospectBuyingSignals),
    escapeCsvField(prospect.prospectTechStack || ''),
    escapeCsvField(prospect.prospectTechGaps || ''),
    escapeCsvField(prospect.prospectCompetitorUsage || ''),
    escapeCsvField(prospect.prospectSwitchingLikelihood || ''),
    escapeCsvField(prospect.prospectGrowthTrajectory || ''),
    escapeCsvField(prospect.prospectTiming || ''),
    escapeCsvField(prospect.outreachAngle || ''),
  ]);

  // Combine headers and rows
  const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

  // Write to file
  writeFileSync(outputPath, csv, 'utf-8');

  return outputPath;
}

function escapeCsvField(field: string): string {
  if (!field) return '';

  // If field contains comma, newline, or quote, wrap in quotes and escape quotes
  if (field.includes(',') || field.includes('\n') || field.includes('"')) {
    return `"${field.replace(/"/g, '""')}"`;
  }

  return field;
}

export function printSummary(prospects: QualifiedProspect[]) {
  console.log('\n═══════════════════════════════════════════════════════════════');
  console.log('                     📊 ENHANCED RESULTS SUMMARY');
  console.log('═══════════════════════════════════════════════════════════════\n');

  if (prospects.length === 0) {
    console.log('No qualified prospects found.\n');
    return;
  }

  console.log(`Total Qualified Prospects: ${prospects.length}\n`);

  // Priority tier distribution
  const highPriority = prospects.filter((p) => p.priorityTier === 'high').length;
  const mediumPriority = prospects.filter((p) => p.priorityTier === 'medium').length;
  const lowPriority = prospects.filter((p) => p.priorityTier === 'low').length;

  console.log('Priority Distribution:');
  console.log('─────────────────────────────────────────────────────────────');
  console.log(`  🔥 High Priority: ${highPriority} prospects`);
  console.log(`  🔶 Medium Priority: ${mediumPriority} prospects`);
  console.log(`  ⚪ Low Priority: ${lowPriority} prospects\n`);

  // Timing distribution
  const hot = prospects.filter((p) => p.prospectTiming?.includes('hot')).length;
  const warm = prospects.filter((p) => p.prospectTiming?.includes('warm')).length;
  const cold = prospects.filter((p) => p.prospectTiming?.includes('cold')).length;

  console.log('Timing Assessment:');
  console.log('─────────────────────────────────────────────────────────────');
  console.log(`  🔥 Hot (actively in-market): ${hot} prospects`);
  console.log(`  🌡️  Warm (showing signals): ${warm} prospects`);
  console.log(`  ❄️  Cold (no recent activity): ${cold} prospects\n`);

  // Show top 5 prospects
  const topProspects = prospects
    .sort((a, b) => {
      // Sort by priority tier first, then by score
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityWeight[a.priorityTier as keyof typeof priorityWeight] || 2;
      const bPriority = priorityWeight[b.priorityTier as keyof typeof priorityWeight] || 2;

      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }
      return b.prospectScore - a.prospectScore;
    })
    .slice(0, 5);

  console.log('Top 5 Prospects:');
  console.log('─────────────────────────────────────────────────────────────\n');

  topProspects.forEach((prospect, index) => {
    const priorityIcon = prospect.priorityTier === 'high' ? '🔥' : prospect.priorityTier === 'medium' ? '🔶' : '⚪';
    const timingIcon = prospect.prospectTiming?.includes('hot') ? '🔥' : prospect.prospectTiming?.includes('warm') ? '🌡️' : '❄️';

    console.log(`${index + 1}. ${priorityIcon} ${prospect.name} (Score: ${prospect.prospectScore}/100) ${timingIcon}`);
    console.log(`   Industry: ${prospect.industry || 'N/A'} | Employees: ${prospect.estimated_num_employees || 'N/A'} | ${prospect.city || 'N/A'}, ${prospect.state || 'N/A'}`);
    console.log(`   Website: ${prospect.website_url || 'N/A'}`);
    console.log(`   Fit Reason: ${prospect.prospectFitReason}`);

    if (prospect.prospectBuyingSignals && prospect.prospectBuyingSignals !== 'none found') {
      console.log(`   💡 Signals: ${prospect.prospectBuyingSignals.substring(0, 120)}${prospect.prospectBuyingSignals.length > 120 ? '...' : ''}`);
    }

    if (prospect.prospectTechStack && prospect.prospectTechStack !== 'unknown') {
      console.log(`   🔧 Tech Match: ${prospect.prospectTechStack.substring(0, 80)}${prospect.prospectTechStack.length > 80 ? '...' : ''}`);
    }

    if (prospect.prospectCompetitorUsage && prospect.prospectCompetitorUsage !== 'none detected') {
      console.log(`   ⚔️  Using Competitor: ${prospect.prospectCompetitorUsage}`);
    }

    if (prospect.outreachAngle) {
      console.log(`   📧 Outreach Angle: ${prospect.outreachAngle.substring(0, 100)}${prospect.outreachAngle.length > 100 ? '...' : ''}`);
    }

    console.log('');
  });

  // Score distribution
  const scoreRanges = {
    '90-100': 0,
    '80-89': 0,
    '70-79': 0,
    '60-69': 0,
  };

  prospects.forEach((prospect) => {
    if (prospect.prospectScore >= 90) scoreRanges['90-100']++;
    else if (prospect.prospectScore >= 80) scoreRanges['80-89']++;
    else if (prospect.prospectScore >= 70) scoreRanges['70-79']++;
    else scoreRanges['60-69']++;
  });

  console.log('Score Distribution:');
  console.log('─────────────────────────────────────────────────────────────');
  Object.entries(scoreRanges).forEach(([range, count]) => {
    console.log(`  ${range}: ${count} prospects`);
  });

  console.log('\n═══════════════════════════════════════════════════════════════\n');
}
