// Type-checks every documented example (`meta.examples[].code`) against the current sources. Run by `check-types`.
import { discoverComponents } from '../src/generate/discover.ts';
import { checkExamples, documentedExamples } from '../src/generate/examples.ts';

const examples = documentedExamples(await discoverComponents());
const problems = await checkExamples(examples);
if (problems.length > 0) {
  console.error(
    `examples: ${problems.length} problem(s) found:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`,
  );
  process.exit(1);
}
console.log(`examples: ${examples.length} example(s) compile`);
