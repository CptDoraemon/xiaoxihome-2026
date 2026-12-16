import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export async function compileScene(write = false) {
  const result = await build({
    root: fileURLToPath(new URL('.', import.meta.url)),
    configFile: false, publicDir: false, logLevel: 'warn',
    build: {
      write, target: 'es2022',
      lib: { entry: 'src/main.js', formats: ['iife'], name: 'xiaoxihomeToronto' },
      rolldownOptions: { output: { entryFileNames: 'toronto-[hash].js' } }
    }
  });
  return result[0].output[0];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log((await compileScene(true)).fileName);
}
