#!/usr/bin/env node

import { execSync } from "child_process";
import { existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const venvPath = join(__dirname, ".venv");
const pythonExecutable = join(venvPath, "bin", "python");
const requirementsPath = join(__dirname, "python-apps", "requirements.txt");

function runCommand(command, description) {
  console.log(`\n📦 ${description}...`);
  try {
    execSync(command, { stdio: "inherit", cwd: __dirname });
    console.log(`✅ ${description} completed successfully`);
  } catch (error) {
    console.error(`❌ Error during ${description}:`, error.message);
    process.exit(1);
  }
}

function checkPython3() {
  try {
    execSync("python3 --version", { stdio: "pipe" });
    return true;
  } catch {
    try {
      execSync("python --version", { stdio: "pipe" });
      return true;
    } catch {
      return false;
    }
  }
}

console.log("🚀 Starting project setup...\n");

// Step 1: Check if Python 3 is available
console.log("🔍 Checking for Python 3...");
if (!checkPython3()) {
  console.error("❌ Python 3 is not installed. Please install Python 3 first.");
  process.exit(1);
}
console.log("✅ Python 3 found");

// Step 2: Create virtual environment if it doesn't exist
if (!existsSync(pythonExecutable)) {
  console.log("\n📦 Creating Python virtual environment...");
  const pythonCmd = existsSync("/usr/bin/python3") ? "python3" : "python";
  runCommand(
    `${pythonCmd} -m venv .venv`,
    "Creating virtual environment"
  );
} else {
  console.log("\n✅ Virtual environment already exists");
}

// Step 3: Install Python dependencies
if (existsSync(requirementsPath)) {
  const pipCmd = join(venvPath, "bin", "pip");
  runCommand(
    `${pipCmd} install --upgrade pip`,
    "Upgrading pip"
  );
  runCommand(
    `${pipCmd} install -r python-apps/requirements.txt`,
    "Installing Python dependencies"
  );
} else {
  console.log("\n⚠️  No requirements.txt found, skipping Python dependency installation");
}

// Step 4: Install Node.js dependencies
if (existsSync(join(__dirname, "package.json"))) {
  runCommand(
    "npm install",
    "Installing Node.js dependencies"
  );
} else {
  console.log("\n⚠️  No package.json found, skipping Node.js dependency installation");
}

// Step 5: Preload the sentiment analysis model
if (existsSync(pythonExecutable)) {
  const downloadModelScript = join(__dirname, "python-apps", "download_model.py");
  if (existsSync(downloadModelScript)) {
    runCommand(
      `${pythonExecutable} ${downloadModelScript}`,
      "Downloading sentiment analysis model"
    );
  } else {
    console.log("\n⚠️  download_model.py not found, skipping model download");
  }
} else {
  console.log("\n⚠️  Virtual environment not found, skipping model download");
}

console.log("\n✨ Setup complete! You can now run the project with:");
console.log("   npm run start\n");

