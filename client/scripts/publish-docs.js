// Copies the production build into /docs, which GitHub Pages serves.
const fs = require('fs');
const path = require('path');

const build = path.join(__dirname, '..', 'build');
const docs = path.join(__dirname, '..', '..', 'docs');

if (!fs.existsSync(path.join(build, 'index.html'))) {
  throw new Error('No build found. Run "npm run build" first.');
}

fs.rmSync(docs, { recursive: true, force: true });
fs.cpSync(build, docs, { recursive: true });

// Pages answers unknown paths with 404.html. Serving the app there makes links
// such as /Action-Tracker/visualize work when opened directly.
fs.copyFileSync(path.join(docs, 'index.html'), path.join(docs, '404.html'));
fs.writeFileSync(path.join(docs, '.nojekyll'), '');

console.log(`Published build to ${docs}`);
