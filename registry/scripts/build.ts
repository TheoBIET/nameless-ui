// Generates the registry, llms.txt and llms-full.txt into dist/public. Fails with every validation problem listed.
import { generate, writeOutput } from '../src/generate/output.ts';

const { files, problems, index } = await generate();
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
