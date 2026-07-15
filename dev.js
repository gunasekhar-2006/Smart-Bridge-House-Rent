const { spawn } = require('child_process');
const path = require('path');

console.log('Starting HouseHunt Client and Server concurrently...\n');

function runProcess(dir, command, args) {
  const p = spawn(command, args, {
    cwd: path.join(__dirname, dir),
    shell: true,
    stdio: 'inherit'
  });

  p.on('error', (err) => {
    console.error(`Failed to start ${dir}:`, err);
  });

  return p;
}

const serverProcess = runProcess('server', 'npm', ['run', 'dev']);
const clientProcess = runProcess('client', 'npm', ['run', 'dev']);

// Handle process exit gracefully
const cleanExit = () => {
  console.log('\nStopping servers...');
  try {
    serverProcess.kill('SIGINT');
  } catch (e) {}
  try {
    clientProcess.kill('SIGINT');
  } catch (e) {}
  process.exit();
};

process.on('SIGINT', cleanExit);
process.on('SIGTERM', cleanExit);
