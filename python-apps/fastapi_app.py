# fastapi_app.py
import sys
import os

# Disable tokenizer parallelism to avoid issues when running from Node.js
os.environ["TOKENIZERS_PARALLELISM"] = "false"

from fastapi import FastAPI
from pydantic import BaseModel
from transformers import pipeline

app = FastAPI()

# Initialize the sentiment analysis pipeline (lightweight model)
# This will download the model on first use
sentiment_pipeline = None

def get_sentiment_pipeline():
    global sentiment_pipeline
    if sentiment_pipeline is None:
        print("[Sentiment Pipeline] Starting model initialization...")
        print("[Sentiment Pipeline] Loading DistilBERT model (this may take a moment on first run)...")
        
        # Using a lightweight DistilBERT model for sentiment analysis
        sentiment_pipeline = pipeline(
            "sentiment-analysis",
            model="distilbert-base-uncased-finetuned-sst-2-english"
        )
        
        print("[Sentiment Pipeline] Model loaded successfully and ready for inference!")
    else:
        print("[Sentiment Pipeline] Using cached model instance")
    return sentiment_pipeline

class Item(BaseModel):
    name: str
    price: float

class TextInput(BaseModel):
    text: str

@app.post("/infer/sentiment")
def analyze_sentiment(input: TextInput):
    """
    Analyze the sentiment of the input text.
    Returns positive or negative sentiment with a confidence score.
    """
    try:
        import sys
        sys.stdout.flush()  # Ensure output is flushed
        
        print(f"[Sentiment Analysis] Processing text: {input.text[:50]}...")
        sys.stdout.flush()
        
        sentiment_pipeline = get_sentiment_pipeline()
        print("[Sentiment Analysis] Running inference...")
        sys.stdout.flush()
        
        # Run inference
        result = sentiment_pipeline(input.text)
        
        print(f"[Sentiment Analysis] Inference complete: {result[0]['label']} ({result[0]['score']:.4f})")
        sys.stdout.flush()
        
        response = {
            "text": input.text,
            "sentiment": result[0]["label"],
            "confidence": result[0]["score"]
        }
        
        print(f"[Sentiment Analysis] Returning response...")
        sys.stdout.flush()
        
        return response
    except Exception as e:
        print(f"[Sentiment Analysis] Error: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.stdout.flush()
        raise