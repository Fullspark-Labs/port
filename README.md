# port

Kill processes on ports, reserve ports for projects.

## Usage

```bash
port kill 3000       # Kill process on port 3000
port list           # List active ports
port reserve myapp 3000  # Reserve port for project
port free myapp    # Free reserved port
```

## Install

```bash
npm install -g @fullsparklabs/port
```