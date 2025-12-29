#!/usr/bin/env python3
"""
Standalone script to download and cache the sentiment analysis model.
This runs directly in Python (not through Node.js) to avoid multiprocessing issues.
"""
import os
import sys

# Disable multiprocessing
os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"

# Disable multiprocessing at Python level
import multiprocessing
try:
    multiprocessing.set_start_method('spawn', force=True)
except RuntimeError:
    pass

from transformers import pipeline
import torch

print("🔄 Downloading sentiment analysis model...")
print("This may take a few minutes (downloading ~268MB model)...\n")

device = 0 if torch.cuda.is_available() else -1
device_name = "GPU (CUDA)" if device == 0 else "CPU"
print(f"Using device: {device_name}")

try:
    # Download and cache the model
    pipeline(
        "sentiment-analysis",
        model="distilbert-base-uncased-finetuned-sst-2-english",
        device=device,
        use_fast=False
    )
    print("\n✅ Model downloaded and cached successfully!")
    print("✨ You can now run sentiment-analysis commands without delay.")
except Exception as e:
    print(f"\n❌ Error downloading model: {e}")
    sys.exit(1)

