# Node-Transformer integration

A Node.js/TypeScript project that demonstrates how to integrate and run a Python FastAPI application doing Huggingface Transformers inference from within a Node.js environment using the `@platformatic/python-node` package.

## Overview

This project showcases a hybrid architecture where:
- **Node.js/TypeScript** acts as the orchestrator and entry point
- **Python FastAPI** handles the API logic and business operations
- Both run in the same process, allowing seamless communication between the two ecosystems


## Features

- **FastAPI Integration**: Runs a FastAPI application with multiple POST endpoints
- **Sentiment Analysis**: NLP-powered sentiment analysis using DistilBERT model
- **Type Safety**: Full TypeScript support for type-safe development
- **Virtual Environment**: Isolated Python environment for dependency management
- **Seamless Communication**: Direct request handling between Node.js and Python

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **Python 3** (v3.8 or higher)
- **npm** (comes with Node.js)

## Setup

**Run the setup script** to initialize the project:
   ```bash
   node setup.mjs
   ```

   This script will:
   - Check for Python 3 installation
   - Create a Python virtual environment (`.venv`)
   - Install Python dependencies from `python-apps/requirements.txt`
   - Install Node.js dependencies from `package.json`
   - Download and cache the sentiment analysis model (`distilbert-base-uncased-finetuned-sst-2-english`) for faster first-time usage

## Usage

Run the Node.js application:

```bash
npm run start -- 'Node.js Loves Python!'
```

**Note**: Use single quotes (`'`) instead of double quotes (`"`) in zsh/bash to avoid issues with special characters like `!`.

This will:
1. Load the Python FastAPI application from `python-apps/fastapi_app.py`
2. Make a POST request to the FastAPI 
3. Do sentiment analysis inference with a local model
4. Print the response from the FastAPI endpoint

## How It Works

1. **Virtual Environment Setup**: The `index.ts` file checks for the existence of `.venv` and configures the environment variables (`VIRTUAL_ENV` and `PATH`) to use the virtual environment's Python interpreter.

2. **Python App Loading**: The `@platformatic/python-node` package loads the FastAPI application from the specified module (`fastapi_app:app`).

3. **Request Handling**: Node.js creates a request object and passes it to the Python FastAPI app, which processes it and returns a response.

4. **Response Processing**: The response is parsed and displayed in the Node.js console.

## Available Scripts

- `npm run start -- 'Your text here'`: Analyzes sentiment of the provided text using the FastAPI endpoint
- `npm run preload-model`: Downloads and caches the sentiment analysis model (automatically run during setup)

## Dependencies

### Node.js Dependencies
- `@platformatic/python-node`: Enables running Python applications from Node.js
- `typescript`: TypeScript compiler
- `@types/node`: TypeScript definitions for Node.js

### Python Dependencies
- `fastapi`: Modern web framework for building APIs
- `pydantic`: Data validation using Python type annotations
- `uvicorn`: ASGI server for running FastAPI applications
- `transformers`: Hugging Face transformers library for NLP models
- `torch`: PyTorch for deep learning model inference

**Note**: The setup script automatically downloads the sentiment analysis model (`distilbert-base-uncased-finetuned-sst-2-english`, ~268MB) during setup. This ensures the model is cached and ready for immediate use when running sentiment analysis commands.

## Development

- The Python app is located in `python-apps/fastapi_app.py`
- The Node.js entry point is `index.ts`
- Modify either file and restart the application to see changes

## License

This is an experimental project for learning and demonstration purposes.

