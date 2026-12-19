import { build } from 'esbuild'
await build({
  entryPoints: ['web/index.tsx'],
  bundle: true,
  format: 'iife',
  outfile: 'public/app.js',
  loader: { '.woff2': 'file' },
  external: ['/fonts/*', '/Selo.png'],
  target: ['safari16.4', 'chrome112'],
  minify: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'eof',
  logLevel: 'info',
})
