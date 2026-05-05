#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn, execSync } = require('child_process');
const net = require('net');

const CONFIG_DIR = path.join(process.env.HOME || process.env.USERPROFILE, '.config', 'port');
const RESERVED_FILE = path.join(CONFIG_DIR, 'reserved.json');

if (!fs.existsSync(CONFIG_DIR)) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

function getReserved() {
  if (!fs.existsSync(RESERVED_FILE)) return {};
  return JSON.parse(fs.readFileSync(RESERVED_FILE, 'utf8'));
}

function saveReserved(data) {
  fs.writeFileSync(RESERVED_FILE, JSON.stringify(data, null, 2));
}

async function getProcessOnPort(port) {
  try {
    const output = execSync('lsof -i :' + port + ' -t', { encoding: 'utf8' });
    return output.trim();
  } catch {
    return null;
  }
}

async function killPort(port) {
  const pid = await getProcessOnPort(port);
  if (!pid) {
    console.log(`✅ No process on port ${port}`);
    return;
  }
  
  return new Promise(resolve => {
    const rl = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout
    });
    rl.question(`Kill process ${pid} on port ${port}? [y/N] `, async answer => {
      rl.close();
      if (answer.toLowerCase() !== 'y') {
        console.log('Cancelled.');
        return resolve();
      }
      
      try {
        process.kill(parseInt(pid), 'SIGTERM');
        setTimeout(() => {
          try {
            process.kill(parseInt(pid), 'SIGKILL');
          } catch {}
        }, 1000);
        console.log(`✅ Killed process ${pid}`);
      } catch (e) {
        console.log(`❌ Failed: ${e.message}`);
      }
      resolve();
    });
  });
}

async function listPorts() {
  try {
    const output = execSync('lsof -i -P -n', { encoding: 'utf8' });
    const lines = output.split('\n').filter(l => l.includes('LISTEN') || l.includes('ESTABLISHED'));
    
    console.log('\n📋 Active Ports:\n');
    console.log('  Port   PID       Command');
    console.log('  ────  ──────   ────────');
    
    lines.slice(1, 20).forEach(line => {
      const parts = line.split(/\s+/);
      if (parts.length >= 9) {
        const port = parts[8]?.split(':').pop() || '';
        const pid = parts[1];
        const cmd = parts[0];
        console.log(`  ${port.slice(0,5).padEnd(5)} ${pid.padEnd(8)} ${cmd}`);
      }
    });
  } catch (e) {
    console.log('No ports found.');
  }
}

function reserve(name, port) {
  const reserved = getReserved();
  reserved[name] = port;
  saveReserved(reserved);
  console.log(`✅ Reserved port ${port} for "${name}"`);
}

function listReserved() {
  const reserved = getReserved();
  const entries = Object.entries(reserved);
  
  console.log('\n📋 Reserved Ports:\n');
  if (entries.length === 0) {
    console.log('  No reserved ports.');
    return;
  }
  
  entries.forEach(([name, port]) => {
    console.log(`  ${port}: ${name}`);
  });
}

async function free(nameOrPort) {
  const reserved = getReserved();
  let port = nameOrPort;
  
  if (isNaN(parseInt(nameOrPort))) {
    port = reserved[nameOrPort];
    if (!port) {
      console.log(`❌ No reserved port for "${nameOrPort}"`);
      return;
    }
    delete reserved[nameOrPort];
    saveReserved(reserved);
  }
  
  await killPort(port);
}

function showHelp() {
  console.log(`
port - Kill processes on ports, reserve for projects

Usage: port <command> [options]

Commands:
  kill <port>         - Kill process on port
  list              - List active ports
  reserve <name> <port> - Reserve port for project
  reserved          - List reserved ports
  free <name|port>   - Free reserved port
  help              - Show this help

Examples:
  port kill 3000
  port reserve myapp 3000
  port free myapp
  port free 3000
`);
}

const cmd = process.argv[2];
const args = process.argv.slice(3);

const commands = {
  kill: async () => {
    if (!args[0]) {
      console.log('Usage: port kill <port>');
      return;
    }
    await killPort(args[0]);
  },
  list: listPorts,
  reserve: () => {
    if (args.length < 2) {
      console.log('Usage: port reserve <name> <port>');
      return;
    }
    reserve(args[0], args[1]);
  },
  reserved: listReserved,
  free: async () => {
    if (!args[0]) {
      console.log('Usage: port free <name|port>');
      return;
    }
    await free(args[0]);
  },
  help: showHelp,
  '-h': showHelp,
  '--help': showHelp
};

if (!cmd) {
  listPorts();
} else if (commands[cmd]) {
  commands[cmd]();
} else {
  showHelp();
}