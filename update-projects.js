#!/usr/bin/env node

/**
 * Update Projects Script
 * Automatically pulls and manages GitHub repositories
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const GITHUB_USERNAME = 'tigertvgamingv2-design';
const PROJECTS_DIR = __dirname;
const REPOS_CONFIG = path.join(PROJECTS_DIR, 'projects.json');

// List of repositories to manage
const REPOSITORIES = [
  { name: 'MC-Server-List', url: 'https://github.com/tigertvgamingv2-design/MC-Server-List.git' },
  { name: 'discord', url: 'https://github.com/tigertvgamingv2-design/discord.git' },
  { name: 'Tesco-Cafe-prototype', url: 'https://github.com/tigertvgamingv2-design/Tesco-Cafe-prototype.git' },
  { name: '3X3-Hammer-Pickaxe', url: 'https://github.com/tigertvgamingv2-design/3X3-Hammer-Pickaxe.git' },
  { name: 'Pie-Chart', url: 'https://github.com/tigertvgamingv2-design/Pie-Chart.git' },
  { name: 'BankNote', url: 'https://github.com/tigertvgamingv2-design/BankNote.git' },
  { name: 'Shard-System', url: 'https://github.com/tigertvgamingv2-design/Shard-System.git' },
  { name: 'nodes', url: 'https://github.com/tigertvgamingv2-design/nodes.git' },
];

function log(message, level = 'info') {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  console.log(`${prefix} ${message}`);
}

function saveConfig() {
  const config = {
    lastUpdated: new Date().toISOString(),
    repositories: REPOSITORIES.map(repo => ({
      name: repo.name,
      url: repo.url,
      localPath: path.join(PROJECTS_DIR, 'projects', repo.name),
    })),
  };
  fs.writeFileSync(REPOS_CONFIG, JSON.stringify(config, null, 2));
  log(`Configuration saved to ${REPOS_CONFIG}`);
}

function ensureProjectsDir() {
  const projectsDir = path.join(PROJECTS_DIR, 'projects');
  if (!fs.existsSync(projectsDir)) {
    fs.mkdirSync(projectsDir, { recursive: true });
    log(`Created projects directory: ${projectsDir}`);
  }
  return projectsDir;
}

function cloneRepository(repo, projectsDir) {
  const repoPath = path.join(projectsDir, repo.name);
  
  if (fs.existsSync(repoPath)) {
    log(`Repository already exists: ${repo.name}`, 'info');
    return false;
  }
  
  try {
    log(`Cloning ${repo.name}...`, 'info');
    execSync(`git clone "${repo.url}" "${repoPath}"`, { stdio: 'inherit' });
    log(`Successfully cloned ${repo.name}`, 'success');
    return true;
  } catch (error) {
    log(`Failed to clone ${repo.name}: ${error.message}`, 'error');
    return false;
  }
}

function updateRepository(repo, projectsDir) {
  const repoPath = path.join(projectsDir, repo.name);
  
  if (!fs.existsSync(repoPath)) {
    log(`Repository not found: ${repo.name}`, 'warn');
    return false;
  }
  
  try {
    log(`Updating ${repo.name}...`, 'info');
    execSync(`cd "${repoPath}" && git fetch origin && git pull origin $(git rev-parse --abbrev-ref HEAD)`, 
      { stdio: 'inherit', shell: true });
    log(`Successfully updated ${repo.name}`, 'success');
    return true;
  } catch (error) {
    log(`Failed to update ${repo.name}: ${error.message}`, 'error');
    return false;
  }
}

function getRepositoryStats(repo, projectsDir) {
  const repoPath = path.join(projectsDir, repo.name);
  
  if (!fs.existsSync(repoPath)) {
    return null;
  }
  
  try {
    const lastCommit = execSync(
      `cd "${repoPath}" && git log -1 --format=%cd --date=iso`,
      { encoding: 'utf-8', shell: true }
    ).trim();
    
    const branch = execSync(
      `cd "${repoPath}" && git rev-parse --abbrev-ref HEAD`,
      { encoding: 'utf-8', shell: true }
    ).trim();
    
    return {
      name: repo.name,
      branch,
      lastCommit,
      path: repoPath,
    };
  } catch (error) {
    log(`Failed to get stats for ${repo.name}: ${error.message}`, 'error');
    return null;
  }
}

function main() {
  log('Starting project update...');
  
  const projectsDir = ensureProjectsDir();
  let clonedCount = 0;
  let updatedCount = 0;
  
  for (const repo of REPOSITORIES) {
    if (!fs.existsSync(path.join(projectsDir, repo.name))) {
      if (cloneRepository(repo, projectsDir)) {
        clonedCount++;
      }
    } else {
      if (updateRepository(repo, projectsDir)) {
        updatedCount++;
      }
    }
  }
  
  // Save configuration
  saveConfig();
  
  // Print status report
  log('\n========== PROJECT STATUS REPORT ==========');
  for (const repo of REPOSITORIES) {
    const stats = getRepositoryStats(repo, projectsDir);
    if (stats) {
      console.log(`\n${stats.name}`);
      console.log(`  Branch: ${stats.branch}`);
      console.log(`  Last Commit: ${stats.lastCommit}`);
      console.log(`  Path: ${stats.path}`);
    }
  }
  
  log('\n========== SUMMARY ==========');
  log(`Cloned: ${clonedCount} repositories`);
  log(`Updated: ${updatedCount} repositories`);
  log(`Total Managed: ${REPOSITORIES.length} repositories`);
  log('\nProject update completed successfully!');
}

// Run the script
main();
