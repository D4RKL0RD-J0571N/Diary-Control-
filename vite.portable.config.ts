import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Single-file portable build:
 * Produces one completely self-contained HTML file with all JS & CSS inlined.
 * Double-click directly in Chrome/Edge on any PC (zero Node.js, zero install).
 */
export default defineConfig(() => {
  // Ensure @vitejs/plugin-react uses the production JSX transform even if host NODE_ENV=development
  process.env.NODE_ENV = 'production';

  return {
    mode: 'production',
    publicDir: false as const,
    plugins: [
      react(),
      tailwindcss(),
      viteSingleFile(),
      {
        name: 'export-portable-artifacts',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const builtHtml = path.resolve(__dirname, 'dist-portable/index.html');
          if (!fs.existsSync(builtHtml)) return;

          const rawHtml = fs.readFileSync(builtHtml, 'utf8');
          const scriptMatch = rawHtml.match(
            /<script([^>]*)>([\s\S]*?)<\/script>/i
          );

          let hardenedHtml = rawHtml;
          if (scriptMatch) {
            const [fullScriptTag, rawAttrs, rawCode] = scriptMatch;
            // Escape HTML document/tag sequences inside string/regex literals so
            // reverse proxies or naive HTML processors never match </head>, <body>,
            // <html>, etc. inside the inline JS payload.
            const escapedCode = rawCode.replace(
              /<(\/?(?:html|head|body|title|script|style)(?=[>\s/])|!--|!doctype\b)/gi,
              '\\x3C$1'
            );
            const cleanAttrs = rawAttrs.replace(/\s+crossorigin(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?/gi, '');
            const cleanScriptTag = `<script${cleanAttrs}>${escapedCode}</script>`;

            // Remove the inline script from <head> and place it at the end of <body>
            // so the document's real <head>, </head>, <body>, and <div id="root">
            // all appear cleanly before the 2MB script payload.
            const scriptStart = rawHtml.indexOf(fullScriptTag);
            const withoutHeadScript =
              scriptStart !== -1
                ? rawHtml.slice(0, scriptStart) +
                  rawHtml.slice(scriptStart + fullScriptTag.length)
                : rawHtml;
            const bodyCloseIdx = withoutHeadScript.lastIndexOf('</body>');
            if (bodyCloseIdx !== -1) {
              hardenedHtml =
                withoutHeadScript.slice(0, bodyCloseIdx) +
                `  ${cleanScriptTag}\n  ` +
                withoutHeadScript.slice(bodyCloseIdx);
            } else {
              hardenedHtml = rawHtml.replace(fullScriptTag, cleanScriptTag);
            }
          }

          fs.writeFileSync(builtHtml, hardenedHtml, 'utf8');

          const portableDir = path.resolve(__dirname, 'portable');
          const publicPortableDir = path.resolve(__dirname, 'public/portable');
          fs.mkdirSync(portableDir, { recursive: true });
          fs.mkdirSync(publicPortableDir, { recursive: true });

          const targetName = 'Control_Diario_ALMACEMA_Portable.html';
          fs.writeFileSync(path.join(portableDir, targetName), hardenedHtml, 'utf8');
          fs.writeFileSync(
            path.join(publicPortableDir, targetName),
            hardenedHtml,
            'utf8'
          );
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      outDir: 'dist-portable',
      emptyOutDir: true,
      assetsInlineLimit: 100000000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          inlineDynamicImports: true,
        },
      },
    },
  };
});
