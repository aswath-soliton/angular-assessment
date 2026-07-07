const { spawn } = require('node:child_process');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const isWindows = process.platform === 'win32';

const children = [
  {
    name: 'mock',
    process: runNpmScript('mock:server')
  },
  {
    name: 'app',
    process: runNpmScript('dev')
  }
];

let shuttingDown = false;

for (const child of children) {
  child.process.on('exit', (code) => {
    if (shuttingDown) {
      return;
    }

    shuttingDown = true;
    for (const otherChild of children) {
      if (!otherChild.process.killed) {
        otherChild.process.kill();
      }
    }

    process.exit(code ?? 0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

function shutdown() {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  for (const child of children) {
    if (!child.process.killed) {
      child.process.kill();
    }
  }
}

function runNpmScript(scriptName) {
  if (isWindows) {
    return spawn('cmd.exe', ['/d', '/s', '/c', 'npm.cmd', 'run', scriptName], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: false
    });
  }

  return spawn('npm', ['run', scriptName], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: false
  });
}
