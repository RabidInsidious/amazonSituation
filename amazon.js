// amazon.js
//
// Usage: node amazon.js
//
// Make sure to use:
//   npm install big.js
//
// The script reads the TSV at the exact path and does
// not copy or load the entire file into memory.

const fs = require('fs');
const readline = require('readline');
const path = '/home/acc.besmera2/amazon_reviews_us_Mobile_Apps_v1_00.tsv';
const Big = require('big.js');

// Increase Big.js decimal places for final division precision:
Big.DP = 40;

async function main() {
  if (!fs.existsSync(path)) {
    console.error(`File not found at: ${path}`);
    process.exit(2);
  }

  const stream = fs.createReadStream(path, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  let headerProcessed = false;
  let helpfulIdx = -1, totalIdx = -1;
  let lineCount = 0;

  // Use Big for sums
  let sumHelpful = Big(0);
  let sumTotal = Big(0);

  for await (const rawLine of rl) {
    // Skip empty lines quickly
    if (!rawLine || rawLine.length === 0) continue;

    // Parse header first
    if (!headerProcessed) {
      const header = rawLine.split('\t').map(h => (h || '').trim().toLowerCase());
      // Try to find common names
      helpfulIdx = header.indexOf('helpful_votes');
      totalIdx = header.indexOf('total_votes');

      // Some variants
      if (helpfulIdx === -1) helpfulIdx = header.indexOf('helpful');
      if (totalIdx === -1) totalIdx = header.indexOf('total');

      // If still not found, try common positions often used in Amazon datasets:
      if (helpfulIdx === -1 || totalIdx === -1) {
        // fallback indices: helpful at 7, total at 8 (0-based)
        helpfulIdx = helpfulIdx === -1 ? 7 : helpfulIdx;
        totalIdx = totalIdx === -1 ? 8 : totalIdx;
        console.warn('Warning: Could not find header columns named "helpful_votes"/"total_votes". Falling back to indices helpful=7, total=8.');
      }

      headerProcessed = true;
      continue; // go to next line
    }

    // parse row
    // split on '\t'.
    const cols = rawLine.split('\t');

    // ensure columns exist
    if (cols.length <= Math.max(helpfulIdx, totalIdx) || cols.length === 0) {
      // malformed line; skip
      continue;
    }

    const helpfulRaw = cols[helpfulIdx] || '0';
    const totalRaw = cols[totalIdx] || '0';

    // Parse numeric strings safely, remove commas
    const helpfulStr = String(helpfulRaw).replace(/,/g, '').trim();
    const totalStr = String(totalRaw).replace(/,/g, '').trim();

    // If values are not numeric, skip the line
    if (!/^\d+(\.\d+)?$/.test(helpfulStr) || !/^\d+(\.\d+)?$/.test(totalStr)) {
      // Some files may use empty or non-numeric tokens; treat as zero
    }

    // Convert to Big (use 0 if empty or invalid)
    const helpfulVal = (helpfulStr && /^\d+(\.\d+)?$/.test(helpfulStr)) ? Big(helpfulStr) : Big(0);
    const totalVal   = (totalStr && /^\d+(\.\d+)?$/.test(totalStr))   ? Big(totalStr)   : Big(0);

    sumHelpful = sumHelpful.plus(helpfulVal);
    sumTotal = sumTotal.plus(totalVal);
    lineCount += 1;
  }

  if (lineCount === 0) {
    console.error('No data lines processed. Check file and header parsing.');
    process.exit(3);
  }

  // Avg helpful = sumHelpful / lineCount
  // Avg unhelpful = (sumTotal - sumHelpful) / lineCount
  const avgHelpful = sumHelpful.div(lineCount);
  const avgUnhelpful = sumTotal.minus(sumHelpful).div(lineCount);

  console.log('Avg Helpful: ' + avgHelpful.toString());
  console.log('Avg Unhelpful: ' + avgUnhelpful.toString());
  console.log(`(Processed ${lineCount} review lines)`);
}

main().catch(err => {
  console.error('Error during processing:', err);
  process.exit(1);
});
