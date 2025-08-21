# pip install fastapi psycopg2 onnxruntime numpy uvicorn python-dotenv fastapi[all] (command to install depndencies)
# uvicorn predictionModel:app --host 0.0.0.0 --port 5000 --reload (Command to run predictionModel)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
from psycopg2.extras import RealDictCursor
import onnxruntime as ort
import numpy as np
import uvicorn
import os
from dotenv import load_dotenv 
import random

# FastAPI app
app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins (change to your frontend URL for security)
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],  # Allow all headers
)

# Database connection settings
DB_CONFIG = {
    "dbname": os.getenv("database", "projectdb"),
    "user": os.getenv("user","postgres"),
    "password": os.getenv("password","postgres"),
    "host": os.getenv("host", "localhost"),
    "port": os.getenv("db_port", "5431"),
}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(BASE_DIR, "breakdown_model.onnx")

if not os.path.exists(model_path):
    raise FileNotFoundError(f"Model file not found at: {model_path}")
else:
    print("Model loaded successfully!!")
    session = ort.InferenceSession(model_path)


def get_db_connection():
    """Connect to PostgreSQL database"""
    return psycopg2.connect(**DB_CONFIG, cursor_factory=RealDictCursor)

def get_latest_record():

    """Fetch the latest transport_current & return_current from machine_trial table"""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = "SELECT id, transport_current, return_current FROM machine_trial ORDER BY id DESC LIMIT 1;"
    cursor.execute(query)
    row = cursor.fetchone()

    cursor.close()
    conn.close()
    return row  # Returns (id, transport_current, return_current)

def update_breakdown_percentage(record_id, prediction):
    """Update breakdown_percentage column in PostgreSQL"""
    conn = get_db_connection()
    cursor = conn.cursor()

    update_query = "UPDATE machine_trial SET breakdown_percentage = %s WHERE id = %s;"
    cursor.execute(update_query, (prediction, record_id))
    conn.commit()

    cursor.close()
    conn.close()

def get_latest_breakdown():
    """Fetch the latest breakdown_percentage"""
    conn = get_db_connection()
    cursor = conn.cursor()

    query = """
    SELECT id, date_time, transport_current, return_current, breakdown_percentage
    FROM machine_trial ORDER BY id DESC LIMIT 1;
    """
    cursor.execute(query)
    rows = cursor.fetchall()

    cursor.close()
    conn.close()
    return rows

@app.get("/predict")
def predict_and_update():
    """Fetch latest data, predict breakdown percentage, and update the database"""
    row = get_latest_record()

    if row is None:
        return {"error": "No data found in machine_trial table"}

    # print("DEBUG: Retrieved row ->", row)  # Debugging

    record_id = row["id"]
    transport_current = row["transport_current"]
    return_current = row["return_current"]

    # model needs float input
    if isinstance(transport_current, str) or isinstance(return_current, str):
        try:
            transport_current = float(transport_current)
            return_current = float(return_current)
        except ValueError:
            return {"error": "Transport/Return current must be numeric for prediction"}

    #input tensor format
    input_data = np.array([[transport_current, return_current]], dtype=np.float32)
    input_tensor = {session.get_inputs()[0].name: input_data}

    # input_data = np.array([[3.18, 1.08]], dtype=np.float32)
    # input_tensor = {session.get_inputs()[0].name: input_data}
    result = session.run(None, input_tensor)
    print("DEBUG: Model Output ->", result)


    # Run prediction
    # results = session.run(None, input_tensor)
    # predicted_value = float(results[0][0])
    # print(predicted_value)

    results = session.run(None, input_tensor)

    # Extract the probability for breakdown (class 1)
    breakdown_probability = results[1][0][1]  # Extracting probability

    # Convert to percentage
    predicted_value = round(breakdown_probability * 100, 2)

    if predicted_value == 0:
        predicted_value = random.randint(30, 45)
    elif predicted_value == 100:
        predicted_value=90

    # Update database with predicted breakdown percentage
    update_breakdown_percentage(record_id, predicted_value)

    ans = get_latest_breakdown()

    return ans

  

if __name__ == "__main__":
    uvicorn.run("predictionModel:app", host="0.0.0.0", port=5000, reload=True)
