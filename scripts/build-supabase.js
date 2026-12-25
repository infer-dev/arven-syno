const path = require('node:path');
const { build } = require('esbuild');

const projectRoot = path.resolve(__dirname, '..');

build({
  absWorkingDir: projectRoot,
  entryPoints: [path.join(projectRoot, 'src', 'supabase-auth.js')],
  outfile: path.join(projectRoot, 'public', 'supabase-auth.js'),
  bundle: true,
  format: 'iife',
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
