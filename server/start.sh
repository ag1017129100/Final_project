#!/bin/bash

# Start Express backend on port 8000
node server.js &

# Start FastAPI prediction service on port 5000
uvicorn predictionModel:app --host 0.0.0.0 --port 5000 &

# Start FastAPI main.py on port 8001
uvicorn main:app --host 0.0.0.0 --port 8001 &

# Keep container running
wait
