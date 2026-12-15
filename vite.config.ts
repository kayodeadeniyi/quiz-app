import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';

function markdownRawPlugin(): Plugin {
  return {
    name: 'markdown-raw-loader',
    load(id) {
      if (id.endsWith('.md')) {
        const content = fs.readFileSync(id, 'utf-8');
        return `export default ${JSON.stringify(content)};`;
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [react(), markdownRawPlugin()],
  build: {
    outDir: 'dist',
  },
});
