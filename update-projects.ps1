# Update Projects Script (PowerShell wrapper)
# Automatically pulls and manages GitHub repositories

$GITHUB_USERNAME = "tigertvgamingv2-design"
$PROJECTS_BASE_DIR = "projects"
$CV_DIR = Get-Location

$REPOSITORIES = @(
    @{ name = "MC-Server-List"; url = "https://github.com/tigertvgamingv2-design/MC-Server-List.git" },
    @{ name = "discord"; url = "https://github.com/tigertvgamingv2-design/discord.git" },
    @{ name = "Tesco-Cafe-prototype"; url = "https://github.com/tigertvgamingv2-design/Tesco-Cafe-prototype.git" },
    @{ name = "3X3-Hammer-Pickaxe"; url = "https://github.com/tigertvgamingv2-design/3X3-Hammer-Pickaxe.git" },
    @{ name = "Pie-Chart"; url = "https://github.com/tigertvgamingv2-design/Pie-Chart.git" },
    @{ name = "BankNote"; url = "https://github.com/tigertvgamingv2-design/BankNote.git" },
    @{ name = "Shard-System"; url = "https://github.com/tigertvgamingv2-design/Shard-System.git" },
    @{ name = "nodes"; url = "https://github.com/tigertvgamingv2-design/nodes.git" }
)

function Log {
    param(
        [string]$Message,
        [string]$Level = "INFO"
    )
    $timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:ss"
    Write-Host "[$timestamp] [$Level] $Message"
}

function EnsureProjectsDir {
    $projectsDir = Join-Path -Path $CV_DIR -ChildPath $PROJECTS_BASE_DIR
    if (-not (Test-Path -Path $projectsDir)) {
        New-Item -ItemType Directory -Path $projectsDir -Force | Out-Null
        Log "Created projects directory: $projectsDir"
    }
    return $projectsDir
}

function CloneRepository {
    param(
        [hashtable]$Repo,
        [string]$ProjectsDir
    )
    
    $repoPath = Join-Path -Path $ProjectsDir -ChildPath $Repo.name
    
    if (Test-Path -Path $repoPath) {
        Log "Repository already exists: $($Repo.name)" "INFO"
        return $false
    }
    
    try {
        Log "Cloning $($Repo.name)..." "INFO"
        & git clone $Repo.url $repoPath
        Log "Successfully cloned $($Repo.name)" "SUCCESS"
        return $true
    }
    catch {
        Log "Failed to clone $($Repo.name): $_" "ERROR"
        return $false
    }
}

function UpdateRepository {
    param(
        [hashtable]$Repo,
        [string]$ProjectsDir
    )
    
    $repoPath = Join-Path -Path $ProjectsDir -ChildPath $Repo.name
    
    if (-not (Test-Path -Path $repoPath)) {
        Log "Repository not found: $($Repo.name)" "WARN"
        return $false
    }
    
    try {
        Log "Updating $($Repo.name)..." "INFO"
        Push-Location $repoPath
        & git fetch origin
        $branch = & git rev-parse --abbrev-ref HEAD
        & git pull origin $branch
        Pop-Location
        Log "Successfully updated $($Repo.name)" "SUCCESS"
        return $true
    }
    catch {
        Log "Failed to update $($Repo.name): $_" "ERROR"
        return $false
    }
}

function GetRepositoryStats {
    param(
        [hashtable]$Repo,
        [string]$ProjectsDir
    )
    
    $repoPath = Join-Path -Path $ProjectsDir -ChildPath $Repo.name
    
    if (-not (Test-Path -Path $repoPath)) {
        return $null
    }
    
    try {
        Push-Location $repoPath
        $lastCommit = & git log -1 --format="%cd --date=iso"
        $branch = & git rev-parse --abbrev-ref HEAD
        Pop-Location
        
        return @{
            name = $Repo.name
            branch = $branch
            lastCommit = $lastCommit
            path = $repoPath
        }
    }
    catch {
        Log "Failed to get stats for $($Repo.name): $_" "ERROR"
        return $null
    }
}

function Main {
    Log "Starting project update from GitHub..."
    Log "Base Directory: $CV_DIR"
    
    $projectsDir = EnsureProjectsDir
    $clonedCount = 0
    $updatedCount = 0
    
    foreach ($repo in $REPOSITORIES) {
        $repoPath = Join-Path -Path $projectsDir -ChildPath $repo.name
        if (-not (Test-Path -Path $repoPath)) {
            if (CloneRepository -Repo $repo -ProjectsDir $projectsDir) {
                $clonedCount++
            }
        }
        else {
            if (UpdateRepository -Repo $repo -ProjectsDir $projectsDir) {
                $updatedCount++
            }
        }
    }
    
    # Print status report
    Write-Host "`n========== PROJECT STATUS REPORT ==========" -ForegroundColor Cyan
    foreach ($repo in $REPOSITORIES) {
        $stats = GetRepositoryStats -Repo $repo -ProjectsDir $projectsDir
        if ($stats) {
            Write-Host "`n$($stats.name)" -ForegroundColor Yellow
            Write-Host "  Branch: $($stats.branch)"
            Write-Host "  Last Commit: $($stats.lastCommit)"
            Write-Host "  Path: $($stats.path)"
        }
    }
    
    Write-Host "`n========== SUMMARY ==========" -ForegroundColor Cyan
    Log "Cloned: $clonedCount repositories"
    Log "Updated: $updatedCount repositories"
    Log "Total Managed: $($REPOSITORIES.Count) repositories"
    Log "Project update completed successfully!" "SUCCESS"
}

# Run the script
Main
