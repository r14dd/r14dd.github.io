import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export async function load(url, context, next) {
  if (url.endsWith('.txt')) {
    const content = readFileSync(fileURLToPath(url), 'utf-8');
    return {
      format: 'module',
      source: `export default ${JSON.stringify(content)};`,
      shortCircuit: true,
    };
  }
  return next(url, context);
}
