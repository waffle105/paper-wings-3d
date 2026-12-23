# Cloudflare Pages deployment

The formal project paper-wings-3d must be deployed with the root index.html,
assets, and cloudflare/_worker.js copied to the output root as _worker.js.
The gateway forwards /api/account and /api/race to the existing Netlify
functions. Deploying without it breaks account and room synchronization.

The GitHub Pages deployment publishes index.html and assets directly.
