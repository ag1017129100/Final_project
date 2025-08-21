# FROM node:18

# # Install Python, pip, and venv
# RUN apt-get update && \
#     apt-get install -y python3 python3-pip python3-venv && \
#     python3 -m venv /app/venv && \
#     /app/venv/bin/pip install --no-cache-dir fastapi psycopg2 onnxruntime numpy uvicorn python-dotenv

# WORKDIR /app

# COPY . .

# RUN npm install

# EXPOSE 4000
# EXPOSE 5000

# CMD ["sh", "-c", "node server.js & /app/venv/bin/uvicorn predictionModel:app --host 0.0.0.0 --port 5000 --reload"]
# Use Node.js + Python base image combo
# FROM python:3.11-slim

# # Install Node.js
# RUN apt-get update && apt-get install -y curl gnupg && \
#     curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
#     apt-get install -y nodejs

# WORKDIR /app

# COPY . .

# # Install Python deps
# RUN pip install --no-cache-dir fastapi uvicorn

# # Install Node deps
# RUN npm install

# # Make sure start.sh is executable
# RUN chmod +x start.sh

# CMD ["./start.sh"]

FROM python:3.11-slim

# Install system tools and Node.js
RUN apt-get update && apt-get install -y curl gnupg build-essential libpq-dev && \
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs

WORKDIR /app

COPY . .

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Install Node dependencies
RUN npm install

# Make sure start.sh is executable
RUN chmod +x start.sh

CMD ["./start.sh"]
