const crypto = require('node:crypto');
function hash(password) {
  if (password.length < 14) {
    process.stderr.write('Use a password with at least 14 characters.\n');
    process.exitCode = 1;
    return;
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  process.stdout.write(`${salt}:${hash}\n`);
}

if (process.stdin.isTTY && process.stdin.setRawMode) {
  let password = '';
  process.stderr.write('Admin password (hidden): ');
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (key) => {
    if (key === '\u0003') process.exit(130);
    if (key === '\r' || key === '\n') {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stderr.write('\n');
      hash(password);
    } else if (key === '\u007f') password = password.slice(0, -1);
    else if (key >= ' ') password += key;
  });
} else {
  let password = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => { password += chunk; });
  process.stdin.on('end', () => hash(password.trimEnd()));
}
