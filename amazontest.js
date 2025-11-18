// -----------------------------
// analyzes the Amazon Mobile App Store reviews
// It calculates average helpful and unhelpful votes.
//
// Before running:
//   npm install big.js
// -----------------------------

const fs = require('fs');
const readline = require('readline');
const Big = require('big.js');

// Path to the TSV file
const path = '/home/acc.besmera2/amazon_reviews_us_Mobile_Apps_v1_00.tsv';

async function main() {
  // 1. Open file as read stream
  const stream = fs.createReadStream(path, { encoding: 'utf8' });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  // 2. Initialize Big.js variables for large numbers
  let sumHelpful = Big(0);
  let sumTotal = Big(0);
  let lineCount = 0;

  // 3. Read line by line
  for await (const line of rl) {
    // TODO: skip header
    // TODO: split line into columns (use '\t')
    // TODO: extract helpful_votes and total_votes columns
    // TODO: add to sums using Big()
    // TODO: increment line counter
  }

  // 4. Compute averages
  // const avgHelpful = sumHelpful.div(lineCount);
  // const avgUnhelpful = sumTotal.minus(sumHelpful).div(lineCount);

  // 5. Print results
  // console.log('Avg Helpful:', avgHelpful.toString());
  // console.log('Avg Unhelpful:', avgUnhelpful.toString());
}

main().catch(err => {
  console.error('Error:', err);
});
