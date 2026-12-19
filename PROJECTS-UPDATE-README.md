# Project Update System

This directory contains an automated system for managing and updating all GitHub repositories from your portfolio.

## Overview

The project update system automatically clones and maintains all repositories from your GitHub account. All projects are stored in the `./projects` directory and can be easily updated with a single command.

## Managed Repositories

Your account has 8 active repositories:

1. **MC-Server-List** - Minecraft server listing project (JavaScript)
2. **discord** - Discord integration project (JavaScript)
3. **Tesco-Cafe-prototype** - Cafe ordering system prototype (HTML)
4. **3X3-Hammer-Pickaxe** - Minecraft plugin for tools (Java)
5. **Pie-Chart** - Minecraft chart visualization plugin (Java)
6. **BankNote** - Minecraft economy/banking system (Java)
7. **Shard-System** - Minecraft dimension management (Java)
8. **nodes** - Node system in Kotlin (Kotlin)

## Usage

### Automatic Updates

#### Using npm (Recommended)
```bash
npm run update:projects
```

#### Using Node.js directly
```bash
node update-projects.js
```

#### Using PowerShell
```powershell
.\update-projects.ps1
```

#### Using Batch file (Windows)
```cmd
update-projects.bat
```

### Watching for Changes (Auto-update every hour)
```bash
npm run update:projects:watch
```

## Project Directory Structure

```
CV/
├── projects/
│   ├── MC-Server-List/
│   ├── discord/
│   ├── Tesco-Cafe-prototype/
│   ├── 3X3-Hammer-Pickaxe/
│   ├── Pie-Chart/
│   ├── BankNote/
│   ├── Shard-System/
│   └── nodes/
├── projects.json          # Last update status
├── projects-config.json   # Repository configuration
├── update-projects.js     # Node.js update script
├── update-projects.ps1    # PowerShell script
└── update-projects.bat    # Windows batch script
```

## Configuration Files

### projects-config.json
Main configuration file containing:
- Repository URLs and metadata
- Language information
- Description for each project
- Update schedule settings
- Local paths

### projects.json
Generated after each update run, contains:
- Last update timestamp
- Full repository listing with paths
- Branch and commit information

## Features

✅ **Automatic Cloning** - Automatically clones repositories if they don't exist  
✅ **Smart Updates** - Only pulls if repository already exists  
✅ **Status Reporting** - Detailed output for each repository  
✅ **Error Handling** - Graceful failure handling with detailed error messages  
✅ **Multi-Platform** - Works on Windows, macOS, and Linux  
✅ **Configuration-Based** - Easy to add/remove repositories  

## How It Works

1. **Creates projects directory** - If it doesn't exist
2. **Checks each repository** - Determines if it needs to be cloned or updated
3. **Clones new repositories** - Runs `git clone` for new projects
4. **Updates existing repositories** - Runs `git fetch` and `git pull` for existing projects
5. **Generates reports** - Shows status, branch, and last commit info
6. **Saves configuration** - Updates `projects.json` with current state

## Scheduling Updates

### Windows Task Scheduler

To schedule automatic updates on Windows:

1. Open Task Scheduler (taskschd.msc)
2. Create New Task
3. Set trigger: Hourly/Daily
4. Set action: `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "C:\Users\User\CV\update-projects.ps1"`
5. Run with highest privileges

### Linux/macOS Cron

Add to crontab (`crontab -e`):

```bash
# Update projects every hour
0 * * * * cd /path/to/CV && node update-projects.js >> /var/log/update-projects.log 2>&1
```

### Docker/Kubernetes

You can containerize this for automated updates:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY update-projects.js .
RUN npm install
CMD ["node", "update-projects.js"]
```

## Troubleshooting

### Git not found
Ensure Git is installed and in your PATH:
```bash
git --version
```

### Permission denied (SSH)
If using SSH URLs, ensure your SSH key is configured:
```bash
ssh-keyscan github.com >> ~/.ssh/known_hosts
```

### Repository locked
If a repository is locked:
```bash
cd projects/[repo-name]
git reset --hard HEAD
cd ../..
npm run update:projects
```

## Example Output

```
[2026-12-19T17:33:10.180Z] [INFO] Starting project update...
[2026-12-19T17:33:10.180Z] [INFO] Created projects directory: C:\Users\User\CV\projects
[2026-12-19T17:33:10.883Z] [SUCCESS] Successfully cloned MC-Server-List
[2026-12-19T17:33:11.576Z] [SUCCESS] Successfully cloned discord
...

========== PROJECT STATUS REPORT ==========

MC-Server-List
  Branch: master
  Last Commit: 2026-12-19 17:24:39 +0000
  Path: C:\Users\User\CV\projects\MC-Server-List

...

========== SUMMARY ==========
Cloned: 8 repositories
Updated: 0 repositories
Total Managed: 8 repositories
```

## Adding New Projects

To add a new repository:

1. Edit `projects-config.json`
2. Add entry to the `repositories` array with name, URL, language, and description
3. Update `update-projects.js` - Add to `REPOSITORIES` array
4. Run `npm run update:projects`

## Development

### Dependencies
- Git (for cloning/pulling)
- Node.js >= 18 (for running the script)
- PowerShell 5.1+ (for PowerShell script)

### Scripts Locations
- **Main script**: `update-projects.js`
- **PowerShell wrapper**: `update-projects.ps1`
- **Batch wrapper**: `update-projects.bat`

## Support

For issues with specific repositories, check their individual README files in the `projects/` directory.

For issues with the update system, check:
1. Git connectivity: `git clone https://github.com/tigertvgamingv2-design/MC-Server-List.git`
2. Permissions: Ensure your user has write permissions to `./projects`
3. Network: Ensure you have internet connectivity

---

Generated: 2026-12-19  
Portfolio Owner: Blake Shepherd (@tigertvgamingv2-design)
