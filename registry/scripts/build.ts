// Generates the registry, llms.txt and llms-full.txt into dist/public. Fails with every validation problem listed,
// including documented examples that do not compile.
import { discoverComponents } from '../src/generate/discover.ts';
import { checkExamples, documentedExamples } from '../src/generate/examples.ts';
import { generate, writeOutput } from '../src/generate/output.ts';

const { files, problems, index } = await generate();
problems.push(...(await checkExamples(documentedExamples(await discoverComponents()))));
if (problems.length > 0) {
  console.error(
    `registry: ${problems.length} problem(s) found:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`,
  );
  process.exit(1);
}
await writeOutput(files);
console.log(
  `registry: wrote ${files.size} files (${index.components.length} component(s), ${index.primitives.length} primitive(s))`,
);
