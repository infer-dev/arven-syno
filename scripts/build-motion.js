const path = require('node:path');
const { build } = require('esbuild');

const projectRoot = path.resolve(__dirname, '..');

build({
  absWorkingDir: projectRoot,
  entryPoints: [path.join(projectRoot, 'src', 'motion-react.jsx')],
  outfile: path.join(projectRoot, 'public', 'motion-react.js'),
  bundle: true,
  format: 'iife',
  globalName: 'ArvenMotion',
  jsx: 'automatic',
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
