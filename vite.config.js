import { defineConfig } from 'vite';
import dotenv from 'dotenv';
import { resolve } from 'path';
import fs from 'fs';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';

dotenv.config();

const SRC_DIR = resolve(__dirname, 'src');
const VERSIONS_DIR = resolve(SRC_DIR, 'versions');
const DIST_DIR = resolve(__dirname, 'dist');
const ONLY_VERSION = process.env.VERSION;

console.log('Building version:', ONLY_VERSION);

// Detect version folders
const versionFolders = fs
  .readdirSync(VERSIONS_DIR, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name)
  .filter(version => !ONLY_VERSION || version === ONLY_VERSION);

// If no matching version found, exit early
if (!ONLY_VERSION || versionFolders.length === 0) {
  console.warn(`⚠️ No version folder found for VERSION=${ONLY_VERSION}. Skipping build.`);
  process.exit(0); // exit without error
}

// Entry map for each version
const versionEntries = Object.fromEntries(
  versionFolders.map(version => [
    version,
    resolve(VERSIONS_DIR, version, 'index.ts') // use 'index.js' if not using TS
  ])
);

// Optional: Root-level main file
const rootMainFile = fs.existsSync(resolve(SRC_DIR, 'ai-chatbot.ts'))
  ? { root: resolve(SRC_DIR, 'ai-chatbot.ts') }
  : {};

export default defineConfig({
  plugins: [cssInjectedByJsPlugin()],
  build: {
    target: 'es2020',
    sourcemap: false,
    minify: 'terser',
    emptyOutDir: false,
    terserOptions: {
      mangle: false
    },
    rollupOptions: {
      input: {
        ...rootMainFile,
        ...versionEntries
      },
      output: {
        dir: DIST_DIR,
        format: 'es',
        entryFileNames: ({ name }) =>
          name === 'root' ? 'ai-chatbot.js' : `${name}/ai-chatbot.js`,
        chunkFileNames: undefined,
        manualChunks: undefined,
        preserveModules: false
      }
    }
  }
});
