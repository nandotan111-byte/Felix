import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distElectronDir = path.join(rootDir, 'dist-electron');

function ensureCommonJsMarker() {
  if (!fs.existsSync(distElectronDir)) {
    fs.mkdirSync(distElectronDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(distElectronDir, 'package.json'),
    JSON.stringify({ type: 'commonjs' }, null, 2),
  );
}

function runSyncOrWait(cmd: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
    proc.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(' ')} exited with code ${code}`));
    });
  });
}

async function waitForServer(url: string, timeoutMs = 20000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // keep polling
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  await runSyncOrWait('npx', ['tsc', '-p', 'electron/tsconfig.electron.json']);
  ensureCommonJsMarker();

  const viteProcess = spawn('npx', ['vite', '--port=5173', '--host=127.0.0.1'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  await waitForServer('http://127.0.0.1:5173');

  const electronProcess = spawn('npx', ['electron', '.'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      ELECTRON_RENDERER_URL: 'http://127.0.0.1:5173',
    },
  });

  electronProcess.on('exit', () => {
    viteProcess.kill();
    process.exit(0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
