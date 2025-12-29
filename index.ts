import { Python, Request } from "@platformatic/python-node";
import path from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";

// Resolve absolute path to venv
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const venvPath = path.resolve(__dirname, ".venv");
const pythonExecutable = path.join(venvPath, "bin", "python");

// Verify venv exists
if (!existsSync(pythonExecutable)) {
  throw new Error(
    `Virtual environment not found at ${venvPath}. Please create it with: python3 -m venv .venv`
  );
}

// MUST be set before creating Python()
// Set VIRTUAL_ENV to the venv directory
process.env.VIRTUAL_ENV = venvPath;
// Prepend venv bin to PATH so 'python' command finds the venv Python
const venvBin = path.join(venvPath, "bin");
process.env.PATH = `${venvBin}:${process.env.PATH || ""}`;
// Disable multiprocessing to avoid issues with Node.js bridge
// Set these BEFORE creating Python() instance
process.env.TOKENIZERS_PARALLELISM = "false";
process.env.OMP_NUM_THREADS = "1";
process.env.MKL_NUM_THREADS = "1";
process.env.PYTHONUNBUFFERED = "1";

const python = new Python({
  docroot: "./python-apps",
  appTarget: "fastapi_app:app",
});

// Get text input from command line arguments
// Handle both direct arguments and --text flag
let textInput = "";

const args = process.argv.slice(2);

if (args.length === 0) {
  console.error("Error: Please provide text input as an argument");
  console.error("\nUsage examples:");
  console.error('  npm run sentiment-analysis -- "Your text here"');
  console.error("  npm run sentiment-analysis -- 'Your text here'");
  console.error("  npm run sentiment-analysis -- Your text here");
  console.error("  npm run sentiment-analysis -- --text 'Your text here'");
  process.exit(1);
}

// Check for --text flag
const textFlagIndex = args.indexOf("--text");
if (textFlagIndex !== -1 && args[textFlagIndex + 1]) {
  textInput = args[textFlagIndex + 1];
} else {
  // Join all arguments in case text contains spaces
  textInput = args.join(" ");
}

// Make request to sentiment analysis endpoint
console.log(`Analyzing sentiment for: "${textInput}"\n`);

try {
  console.log("📤 Sending request to /infer/sentiment...");
  const response = await python.handleRequest(
    new Request({
      method: "POST",
      url: "/infer/sentiment",
      headers: {
        "Content-Type": "application/json",
      },
      body: Buffer.from(
        JSON.stringify({
          text: textInput,
        })
      ),
    })
  );

  console.log("📥 Received response, parsing...");
  
  // Handle response
  const responseBody = (response as unknown as { body: Buffer }).body;
  if (!responseBody) {
    console.error("❌ No response body received");
    process.exit(1);
  }

  const responseText = responseBody.toString();
  let result;
  
  try {
    result = JSON.parse(responseText);
  } catch (parseError) {
    console.error("❌ Failed to parse response as JSON:");
    console.error("Response:", responseText);
    process.exit(1);
  }

  if (!result.text || !result.sentiment || result.confidence === undefined) {
    console.error("❌ Invalid response format:");
    console.error("Response:", result);
    process.exit(1);
  }
  
  console.log(`Text: ${result.text}`);
  console.log(`Sentiment: ${result.sentiment}`);
  console.log(`Confidence: ${(result.confidence * 100).toFixed(2)}%`);
} catch (error) {
  console.error("❌ Error calling sentiment analysis endpoint:");
  if (error instanceof Error) {
    console.error("Error message:", error.message);
    console.error("Stack:", error.stack);
  } else {
    console.error("Error:", error);
  }
  process.exit(1);
}

