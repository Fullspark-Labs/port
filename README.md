# port

<p align="center">
  <a href="https://www.npmjs.com/package/@fullsparklabs/port">
    <img src="https://img.shields.io/npm/v/@fullsparklabs/port.svg" alt="npm version">
  </a>
  <a href="https://www.npmjs.com/package/@fullsparklabs/port">
    <img src="https://img.shields.io/npm/dm/@fullsparklabs/port.svg" alt="npm downloads">
  </a>
  <a href="https://github.com/Fullspark-Labs/port/blob/main/LICENSE">
    <img src="https://img.shields.io/npm/l/@fullsparklabs/port.svg" alt="license">
  </a>
</p>

Kill processes on ports, reserve ports for projects. Never get "Port in use" again.

## Why port?

- **Quick** - Kill process on port in one command
- **Organized** - Reserve ports for named projects
- **Visible** - See all active ports at a glance

## Installation

```bash
npm install -g @fullsparklabs/port
```

Or use directly:

```bash
npx @fullsparklabs/port list
```

## Usage

### Kill Process on Port

```bash
port kill 3000

# Output:
# Kill process 12345 on port 3000? [y/N] y
# ✅ Killed process 12345
```

### List Active Ports

```bash
port list

# Output:
# 📋 Active Ports:
#   Port   PID       Command
#   ────  ──────   ────────
#   3000  12345     node
#   5432  67890     postgres
#   8080  11111     java
```

### Reserve Port for Project

```bash
port reserve myapp 3000

# Output:
# ✅ Reserved port 3000 for "myapp"
```

### Free Reserved Port

```bash
port free myapp

# Output:
# Free port 3000? [y/N] y
# ✅ Killed process 12345
```

## Examples

| Situation | Command |
|-----------|---------|
| Port 3000 in use | `port kill 3000` |
| See what's running | `port list` |
| Save port for app | `port reserve myapp 3000` |
| Free up port | `port free myapp` |
| Free by port number | `port free 3000` |

## Commands

| Command | Description |
|---------|-------------|
| `kill <port>` | Kill process on port |
| `list` | List active ports |
| `reserve <name> <port>` | Reserve port for project |
| `reserved` | List reserved ports |
| `free <name\|port>` | Free reserved port |

## License

MIT