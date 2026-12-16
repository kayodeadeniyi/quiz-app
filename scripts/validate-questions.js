#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');

const files = [
  { name: 'Round 1', path: path.join(__dirname, '..', 'src', 'config', 'questions-round1.json'), expectedCount: 30 },
  { name: 'Round 2', path: path.join(__dirname, '..', 'src', 'config', 'questions-round2.json'), expectedCount: 150 },
];

let hasError = false;
const allQuestions = new Map();

for (const file of files) {
  const data = JSON.parse(fs.readFileSync(file.path, 'utf8'));
  const errors = [];
  const warnings = [];
  const answerCounts = { a: 0, b: 0, c: 0, d: 0, e: 0 };
  let longestIsAnswer = 0;

  if (!Array.isArray(data)) {
    errors.push('Root JSON value must be an array.');
  } else {
    if (data.length !== file.expectedCount) {
      warnings.push(`Expected ${file.expectedCount} questions, found ${data.length}.`);
    }

    const seenInFile = new Set();

    data.forEach((q, index) => {
      const expectedId = index + 1;
      if (q.id !== expectedId) {
        errors.push(`Item at index ${index} has id=${q.id}, expected ${expectedId}.`);
      }
      if (!q.book || typeof q.book !== 'string') {
        errors.push(`Q${q.id}: missing or invalid "book" field.`);
      }
      if (!q.reference || typeof q.reference !== 'string') {
        errors.push(`Q${q.id}: missing or invalid "reference" field.`);
      }
      if (!q.question || typeof q.question !== 'string' || !q.question.trim()) {
        errors.push(`Q${q.id}: missing or empty "question".`);
      } else {
        const normalized = q.question.toLowerCase().trim();
        if (seenInFile.has(normalized)) {
          errors.push(`Q${q.id}: duplicate question within ${file.name}.`);
        }
        seenInFile.add(normalized);

        if (allQuestions.has(normalized)) {
          errors.push(`Q${q.id}: duplicates ${allQuestions.get(normalized)}.`);
        } else {
          allQuestions.set(normalized, `${file.name} Q${q.id}`);
        }
        if (/(Judges|Galatians)\s+\d+:\d+/.test(q.question)) {
          warnings.push(`Q${q.id}: prompt still contains an inline verse citation.`);
        }
        if (/,\s*\d+\?$/.test(q.question)) {
          errors.push(`Q${q.id}: prompt ends with stray verse fragment.`);
        }
      }

      const optionKeys = q.options && typeof q.options === 'object' ? Object.keys(q.options) : [];
      if (optionKeys.join(',') !== 'a,b,c,d,e') {
        errors.push(`Q${q.id}: option keys must be a,b,c,d,e (found ${optionKeys.join(',')}).`);
      } else {
        const vals = Object.values(q.options).map((v) => String(v).toLowerCase().trim());
        if (vals.some((v) => !v)) {
          errors.push(`Q${q.id}: contains an empty option.`);
        }
        if (new Set(vals).size !== vals.length) {
          errors.push(`Q${q.id}: contains duplicate option values.`);
        }

        if (!Object.prototype.hasOwnProperty.call(q.options, q.answer)) {
          errors.push(`Q${q.id}: answer "${q.answer}" is not a valid option key.`);
        } else {
          answerCounts[q.answer] += 1;
          const ansText = q.options[q.answer];
          const otherLens = Object.entries(q.options)
            .filter(([k]) => k !== q.answer)
            .map(([, v]) => v.length);
          const maxOther = Math.max(...otherLens);
          if (ansText.length > maxOther) {
            longestIsAnswer += 1;
          }
          if (ansText.length > maxOther * 1.4 && ansText.length - maxOther >= 15) {
            warnings.push(
              `Q${q.id}: correct answer (${ansText.length} chars) is much longer than longest distractor (${maxOther} chars).`
            );
          }
        }
      }
    });
  }

  console.log(`\n=== ${file.name} (${data.length} questions) ===`);
  console.log('Answer distribution:', answerCounts);
  console.log(
    `Correct option strictly longest: ${longestIsAnswer}/${data.length} (${Math.round(
      (longestIsAnswer / data.length) * 100
    )}%)`
  );

  if (warnings.length > 0) {
    console.log(`Warnings (${warnings.length}):`);
    warnings.forEach((w) => console.log(`  - ${w}`));
  }
  if (errors.length > 0) {
    hasError = true;
    console.error(`Errors (${errors.length}):`);
    errors.forEach((e) => console.error(`  - ${e}`));
  } else {
    console.log('Validation passed with 0 errors.');
  }
}

if (hasError) {
  process.exit(1);
}
