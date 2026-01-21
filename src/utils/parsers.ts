import { EnhancedICPData, EnhancedCompanyScore } from '../types.js';

export function parseEnhancedICPResponse(response: string): EnhancedICPData {
  // Clean up response - remove citation markers like [5][6]
  const cleanedResponse = response.replace(/\[\d+\]/g, '').trim();

  // Enhanced pattern with all optional sections
  const pattern = /INDUSTRIES\|(.*?)\|SIZES\|(.*?)\|ROLES\|(.*?)\|POINTS\|(.*?)\|VALUE\|(.*?)(?:\|TECH\|(.*?))?(?:\|INTEGRATIONS\|(.*?))?(?:\|TECH_SIGNALS\|(.*?))?(?:\|FUNDING\|(.*?))?(?:\|BMODEL\|(.*?))?(?:\|REVENUE\|(.*?))?(?:\|GEO\|(.*?))?(?:\|TRIGGERS\|(.*?))?(?:\|CYCLE\|(.*?))?(?:\|EXCLUDE\|(.*?))?(?:\|REDFLAG\|(.*?))?(?:\|COMPETITORS\|(.*?))?(?:\|DIFF\|(.*?))?(?:\|WINSEG\|(.*))?$/;

  let match = cleanedResponse.match(pattern);

  // Fallback for basic format (ROLES mislabeled as SIZES)
  if (!match) {
    const altPattern = /INDUSTRIES\|(.*?)\|SIZES\|(.*?)\|SIZES\|(.*?)\|POINTS\|(.*?)\|VALUE\|(.*?)(?:\|TECH\|(.*?))?(?:\|INTEGRATIONS\|(.*?))?(?:\|TECH_SIGNALS\|(.*?))?(?:\|FUNDING\|(.*?))?(?:\|BMODEL\|(.*?))?(?:\|REVENUE\|(.*?))?(?:\|GEO\|(.*?))?(?:\|TRIGGERS\|(.*?))?(?:\|CYCLE\|(.*?))?(?:\|EXCLUDE\|(.*?))?(?:\|REDFLAG\|(.*?))?(?:\|COMPETITORS\|(.*?))?(?:\|DIFF\|(.*?))?(?:\|WINSEG\|(.*))?$/;
    match = cleanedResponse.match(altPattern);

    if (match) {
      console.log('⚠️  Detected formatting issue: ROLES was labeled as SIZES. Auto-correcting...');
    }
  }

  // Fallback for basic format without enhanced sections
  if (!match) {
    const basicPattern = /INDUSTRIES\|(.*?)\|SIZES\|(.*?)\|ROLES\|(.*?)\|POINTS\|(.*?)\|VALUE\|(.*)/;
    match = cleanedResponse.match(basicPattern);

    if (match) {
      console.log('⚠️  Using basic ICP format. Enhanced sections not provided.');
      return {
        industries: match[1].trim(),
        sizes: match[2].trim(),
        roles: match[3].trim(),
        painPoints: match[4].trim(),
        valueProp: match[5].trim(),
      };
    }
  }

  if (!match) {
    // Try to extract just the pipe-delimited portion if response has extra text
    const extractMatch = cleanedResponse.match(/INDUSTRIES\|.*?(?:\n|$)/);
    if (extractMatch) {
      const extractedLine = extractMatch[0].trim();
      console.log('⚠️  Response contained extra text. Extracting pipe-delimited portion...');

      // Try parsing the extracted line
      match = extractedLine.match(pattern);
      if (!match) {
        const altPattern = /INDUSTRIES\|(.*?)\|SIZES\|(.*?)\|SIZES\|(.*?)\|POINTS\|(.*?)\|VALUE\|(.*?)(?:\|TECH\|(.*?))?(?:\|INTEGRATIONS\|(.*?))?(?:\|TECH_SIGNALS\|(.*?))?(?:\|FUNDING\|(.*?))?(?:\|BMODEL\|(.*?))?(?:\|REVENUE\|(.*?))?(?:\|GEO\|(.*?))?(?:\|TRIGGERS\|(.*?))?(?:\|CYCLE\|(.*?))?(?:\|EXCLUDE\|(.*?))?(?:\|REDFLAG\|(.*?))?(?:\|COMPETITORS\|(.*?))?(?:\|DIFF\|(.*?))?(?:\|WINSEG\|(.*))?$/;
        match = extractedLine.match(altPattern);
      }
    }

    if (!match) {
      throw new Error(
        `Failed to parse ICP response. Expected format with required and optional sections.\nGot: ${cleanedResponse.substring(0, 500)}...\n\nPlease check the Perplexity API response format.`
      );
    }
  }

  return {
    industries: match[1]?.trim() || '',
    sizes: match[2]?.trim() || '',
    roles: match[3]?.trim() || '',
    painPoints: match[4]?.trim() || '',
    valueProp: match[5]?.trim() || '',
    tech: match[6]?.trim(),
    integrations: match[7]?.trim(),
    techSignals: match[8]?.trim(),
    funding: match[9]?.trim(),
    businessModel: match[10]?.trim(),
    revenue: match[11]?.trim(),
    geo: match[12]?.trim(),
    triggers: match[13]?.trim(),
    salesCycle: match[14]?.trim(),
    exclude: match[15]?.trim(),
    redFlags: match[16]?.trim(),
    competitors: match[17]?.trim(),
    differentiation: match[18]?.trim(),
    winningSegments: match[19]?.trim(),
  };
}

export function parseEnhancedScoreResponse(response: string): EnhancedCompanyScore {
  // Clean up response - remove citation markers
  const cleanedResponse = response.replace(/\[\d+\]/g, '').trim();

  // Enhanced pattern: SCORE|...|REASON|...|SIGNALS|...|TECH_MATCH|...|TECH_GAPS|...|COMPETITOR|...|SWITCHING|...|GROWTH|...|TIMING|...
  const pattern = /SCORE\|(.*?)\|REASON\|(.*?)\|SIGNALS\|(.*?)(?:\|TECH_MATCH\|(.*?))?(?:\|TECH_GAPS\|(.*?))?(?:\|COMPETITOR\|(.*?))?(?:\|SWITCHING\|(.*?))?(?:\|GROWTH\|(.*?))?(?:\|TIMING\|(.*))?$/;

  let match = cleanedResponse.match(pattern);

  // Fallback for basic format
  if (!match) {
    const basicPattern = /SCORE\|(.*?)\|REASON\|(.*?)\|SIGNALS\|(.*)/;
    match = cleanedResponse.match(basicPattern);

    if (match) {
      console.log('⚠️  Using basic scoring format. Enhanced intelligence sections not provided.');
      const score = parseInt(match[1].trim());
      if (isNaN(score)) {
        throw new Error(`Invalid score: ${match[1]}`);
      }

      return {
        score,
        reason: match[2].trim(),
        signals: match[3].trim(),
        techMatch: 'unknown',
        techGaps: 'unknown',
        competitor: 'unknown',
        switching: 'unknown',
        growth: 'unknown',
        timing: 'unknown',
      };
    }
  }

  if (!match) {
    throw new Error(
      `Failed to parse score response. Expected format: SCORE|...|REASON|...|SIGNALS|...\nGot: ${cleanedResponse.substring(0, 500)}...`
    );
  }

  const score = parseInt(match[1].trim());
  if (isNaN(score)) {
    throw new Error(`Invalid score: ${match[1]}`);
  }

  return {
    score,
    reason: match[2]?.trim() || '',
    signals: match[3]?.trim() || 'none found',
    techMatch: match[4]?.trim() || 'unknown',
    techGaps: match[5]?.trim() || 'unknown',
    competitor: match[6]?.trim() || 'none detected',
    switching: match[7]?.trim() || 'unknown',
    growth: match[8]?.trim() || 'unknown',
    timing: match[9]?.trim() || 'unknown',
  };
}

// Legacy exports for backward compatibility
export const parseICPResponse = parseEnhancedICPResponse;
export const parseScoreResponse = parseEnhancedScoreResponse;
