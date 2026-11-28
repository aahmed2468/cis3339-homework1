const { spawnSync } = require('child_process');
const path = require('path');

if (process.env.CIS3339_INSTALL_ALL) process.exit(0);

const root = path.join(__dirname, '..');
const env = { ...process.env, CIS3339_INSTALL_ALL: '1' };
for (const key of Object.keys(env)) {
  const k = key.toLowerCase();
  if (k === 'npm_config_prefix' || k === 'npm_config_global' || k === 'npm_config_workspace' || k === 'npm_config_workspaces') {
    delete env[key];
  }
}

for (const folder of ['backend', 'frontend']) {
  console.log(`\n> Installing ${folder} packages...`);
  const cwd = path.join(root, folder);
  const npmCli = process.env.npm_execpath;
  const result = npmCli && npmCli.endsWith('.js')
    ? spawnSync(process.execPath, [npmCli, 'install'], { cwd, env, stdio: 'inherit' })
    : spawnSync('npm', ['install'], { cwd, env, stdio: 'inherit', shell: true });
  if (result.status !== 0) {
    console.error(`\nInstalling ${folder} packages failed.`);
    process.exit(result.status || 1);
  }
}
console.log('\nAll packages installed. Next: npm run build, then npm start');