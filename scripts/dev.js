#!/usr/bin/env node
/* Runs API + Web together in one terminal. */
const { spawn } = require('child_process');

const procs = [
  { name: 'api', color: '\x1b[36m', cmd: 'npm', args: ['--prefix', 'server', 'run', 'dev'] },
  { name: 'web', color: '\x1b[35m', cmd: 'npm', args: ['--prefix', 'client', 'run', 'dev'] },
];

const children = procs.map(({ name, color, cmd, args }) => {
  const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' });
  const tag = `${color}[${name}]\x1b[0m `;
  const pipe = (stream, out) => {
    stream.setEncoding('utf8');
    let buf = '';
    stream.on('data', (chunk) => {
      buf += chunk;
      const lines = buf.split('\n');
      buf = lines.pop();
      lines.forEach((l) => out.write(tag + l + '\n'));
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  return child;
});

const shutdown = () => children.forEach((c) => c.kill('SIGINT'));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
