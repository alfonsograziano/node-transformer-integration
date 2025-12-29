import { execSync } from "child_process";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const venvPath = path.resolve(__dirname, ".venv");
const pythonExecutable = path.join(venvPath, "bin", "python");
const requirementsPath = path.join(__dirname, "python-apps", "requirements.txt");

console.log("🔍 Checking dependencies...\n");

// Check Python virtual environment
if (!existsSync(pythonExecutable)) {
  console.error("❌ Python virtual environment not found");
  console.error(`   Expected at: ${venvPath}`);
  console.error("\n   Run: npm run setup");
  process.exit(1);
}
console.log("✅ Python virtual environment found");

// Check if requirements.txt exists
if (!existsSync(requirementsPath)) {
  console.error("❌ requirements.txt not found");
  process.exit(1);
}
console.log("✅ requirements.txt found");

  // Check Python packages
try {
  console.log("\n📦 Checking Python packages...");
  const packages: { name: string; importName: string }[] = [
    { name: "fastapi", importName: "fastapi" },
    { name: "pydantic", importName: "pydantic" },
    { name: "uvicorn", importName: "uvicorn" },
    { name: "transformers", importName: "transformers" },
    { name: "torch", importName: "torch" },
  ];

  let allInstalled = true;
  for (const pkg of packages) {
    try {
      execSync(
        `${pythonExecutable} -c "import ${pkg.importName}"`,
        { stdio: "ignore", cwd: __dirname }
      );
      console.log(`   ✅ ${pkg.name}`);
    } catch (error) {
      console.log(`   ❌ ${pkg.name} - NOT INSTALLED`);
      allInstalled = false;
    }
  }

  if (!allInstalled) {
    console.error("\n❌ Some Python packages are missing");
    console.error("   Run: npm run setup");
    process.exit(1);
  }

  console.log("\n✅ All dependencies are installed!");
  console.log("\n💡 Tip: Run 'npm run preload-model' to download and cache the ML model");
} catch (error) {
  console.error("❌ Error checking dependencies:", error);
  process.exit(1);
}

