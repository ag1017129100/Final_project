import os
import tempfile
import shutil
import hashlib
import threading
import re
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import List
from dotenv import load_dotenv
import psycopg2
import pyttsx3
import textract

from langchain_community.document_loaders import (
    PyPDFLoader,
    UnstructuredExcelLoader,
    UnstructuredWordDocumentLoader,
)
from langchain.schema import Document
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores.pgvector import PGVector
from langchain.chains import RetrievalQA
from langchain_groq import ChatGroq

# Load environment variables
load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
PGVECTOR_CONNECTION = os.getenv("PGVECTOR_URL")
COLLECTION_NAME = "pdf_excel_docs"

# FastAPI router
router = APIRouter()

# Embedding model
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# TTS
def speak_text(text: str):
    try:
        engine = pyttsx3.init()
        engine.setProperty("rate", 150)
        engine.say(text)
        engine.runAndWait()
        engine.stop()
    except Exception as e:
        print("TTS error:", e)

# Clean output for speech
def extract_readable_text(text: str) -> str:
    match = re.search(r"</think>(.*)", text, re.DOTALL | re.IGNORECASE)
    if match:
        text = match.group(1)
    return re.sub(r"[\*\#@]", "", text).strip()

# Hashing
def get_file_hash(file_bytes):
    return hashlib.sha256(file_bytes).hexdigest()

def file_already_processed(file_hash):
    conn = psycopg2.connect(PGVECTOR_CONNECTION)
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS file_uploads (
            filename TEXT,
            filehash TEXT PRIMARY KEY,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cur.execute("SELECT 1 FROM file_uploads WHERE filehash = %s", (file_hash,))
    exists = cur.fetchone() is not None
    conn.commit()
    cur.close()
    conn.close()
    return exists

def mark_file_processed(filename, file_hash):
    conn = psycopg2.connect(PGVECTOR_CONNECTION)
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO file_uploads (filename, filehash) VALUES (%s, %s) ON CONFLICT DO NOTHING",
        (filename, file_hash),
    )
    conn.commit()
    cur.close()
    conn.close()

# Custom loader for .doc using textract
def load_doc_with_textract(file_path: str) -> List[Document]:
    try:
        text = textract.process(file_path).decode("utf-8")
        return [Document(page_content=text, metadata={"source": os.path.basename(file_path)})]
    except Exception as e:
        print(f"Error extracting .doc file: {e}")
        return []

# Upload endpoint
@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    temp_dir = tempfile.mkdtemp()
    all_docs = []

    try:
        for f in files:
            content = await f.read()
            file_hash = get_file_hash(content)
            if file_already_processed(file_hash):
                continue

            ext = os.path.splitext(f.filename)[1].lower()
            if ext not in [".pdf", ".xlsx", ".xls", ".docx", ".doc"]:
                continue

            file_path = os.path.join(temp_dir, f.filename)
            with open(file_path, "wb") as out:
                out.write(content)

            if ext == ".pdf":
                docs = PyPDFLoader(file_path).load()
            elif ext in [".xlsx", ".xls"]:
                docs = UnstructuredExcelLoader(file_path).load()
            elif ext == ".docx":
                docs = UnstructuredWordDocumentLoader(file_path).load()
            elif ext == ".doc":
                docs = load_doc_with_textract(file_path)
            else:
                continue

            for doc in docs:
                doc.metadata["source"] = f.filename
                doc.metadata["hash"] = file_hash
                doc.metadata["uploaded_at"] = datetime.utcnow().isoformat()

            all_docs.extend(docs)
            mark_file_processed(f.filename, file_hash)

        if not all_docs:
            return {"message": "No new files processed."}

        chunks = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100).split_documents(all_docs)

        PGVector.from_documents(
            documents=chunks,
            embedding=embedding_model,
            collection_name=COLLECTION_NAME,
            connection_string=PGVECTOR_CONNECTION,
        )

        return {"message": " Files embedded in PGVector successfully."}
    finally:
        shutil.rmtree(temp_dir)

# Ask endpoint
@router.post("/ask")
async def ask_question(question: str = Form(...)):
    if not question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    vector_store = PGVector.from_existing_index(
        collection_name=COLLECTION_NAME,
        connection_string=PGVECTOR_CONNECTION,
        embedding=embedding_model,
    )

    retriever = vector_store.as_retriever()
    llm = ChatGroq(groq_api_key=GROQ_API_KEY, model_name="deepseek-r1-distill-llama-70b")

    qa = RetrievalQA.from_chain_type(
        llm=llm,
        chain_type="stuff",
        retriever=retriever,
        return_source_documents=True,
    )

    result = qa.invoke({"query": question})
    answer = result["result"]
    readable_answer = extract_readable_text(answer)

    threading.Thread(target=speak_text, args=(readable_answer,), daemon=True).start()

    return {
        "answer": answer,
        "sources": [
            {"content": doc.page_content, "metadata": doc.metadata}
            for doc in result["source_documents"]
        ],
    }















# import os
# import tempfile
# import shutil
# import hashlib
# import threading
# import re
# import queue
# from datetime import datetime
# from fastapi import UploadFile, File, Form, HTTPException
# from fastapi import APIRouter
# from typing import List
# from dotenv import load_dotenv
# import psycopg2
# from pydantic import BaseModel
# from langchain_community.document_loaders import PyPDFLoader, UnstructuredExcelLoader
# from langchain.text_splitter import RecursiveCharacterTextSplitter
# from langchain_huggingface import HuggingFaceEmbeddings
# from langchain_community.vectorstores.pgvector import PGVector
# from langchain.chains import RetrievalQA
# from langchain_groq import ChatGroq

# # Load environment variables
# load_dotenv()
# GROQ_API_KEY = os.getenv("GROQ_API_KEY")
# PGVECTOR_CONNECTION = os.getenv("PGVECTOR_URL")
# COLLECTION_NAME = "pdf_excel_docs"

# # Create router to be included in main app
# router = APIRouter()

# # Embedding model
# embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# # --- UTILITY FUNCTIONS ---

# # def speak_text_async(text: str):
# #     """Run TTS in background thread after cleaning text."""
# #     def _speak():
# #         try:
# #             import pyttsx3
# #             engine = pyttsx3.init()
# #             engine.say(text)
# #             engine.runAndWait()
# #             engine.stop()
# #         except Exception as e:
# #             print(f"TTS Error: {e}")
# #     threading.Thread(target=_speak, daemon=True).start()

# # def extract_readable_text(text: str) -> str:
# #     """
# #     Extract content after </think> and remove markdown/special characters.
# #     """
# #     match = re.search(r"</think>(.*)", text, re.DOTALL | re.IGNORECASE)
# #     if match:
# #         clean_text = match.group(1)
# #         clean_text = re.sub(r"[\*\#@]", "", clean_text)  # Remove **, ##, @
# #         return clean_text.strip()
# #     return ""

# def speak_text_async(text: str):
#     """Speak text using pyttsx3 in a background thread with proper reset."""
#     def _speak():
#         try:
#             import pyttsx3
#             engine = pyttsx3.init()
#             engine.setProperty('rate', 150)  # Slower speaking speed
#             engine.say(text)
#             engine.runAndWait()
#         except Exception as e:
#             print(f"TTS Error: {e}")
#         finally:
#             try:
#                 engine.stop()
#                 engine.endLoop()
#             except:
#                 pass
#     threading.Thread(target=_speak, daemon=True).start()

# def extract_readable_text(text: str) -> str:
#     """
#     Extracts content after </think> if present; else returns full text.
#     Cleans markdown-like characters.
#     """
#     match = re.search(r"</think>(.*)", text, re.DOTALL | re.IGNORECASE)
#     if match:
#         clean_text = match.group(1)
#     else:
#         clean_text = text

#     clean_text = re.sub(r"[\*\#@]", "", clean_text)
#     return clean_text.strip()

# def get_file_hash(file_bytes):
#     return hashlib.sha256(file_bytes).hexdigest()

# def file_already_processed(file_hash):
#     conn = psycopg2.connect(PGVECTOR_CONNECTION)
#     cur = conn.cursor()
#     cur.execute("""CREATE TABLE IF NOT EXISTS file_uploads (
#         filename TEXT,
#         filehash TEXT PRIMARY KEY,
#         uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
#     )""")
#     cur.execute("SELECT 1 FROM file_uploads WHERE filehash = %s", (file_hash,))
#     exists = cur.fetchone() is not None
#     conn.commit()
#     cur.close()
#     conn.close()
#     return exists

# def mark_file_processed(filename, file_hash):
#     conn = psycopg2.connect(PGVECTOR_CONNECTION)
#     cur = conn.cursor()
#     cur.execute("INSERT INTO file_uploads (filename, filehash) VALUES (%s, %s) ON CONFLICT DO NOTHING", (filename, file_hash))
#     conn.commit()
#     cur.close()
#     conn.close()

# # --- ENDPOINTS ---

# @router.post("/upload")
# async def upload_files(files: List[UploadFile] = File(...)):
#     temp_dir = tempfile.mkdtemp()
#     all_docs = []

#     try:
#         for f in files:
#             content = await f.read()
#             file_hash = get_file_hash(content)

#             if file_already_processed(file_hash):
#                 continue

#             ext = os.path.splitext(f.filename)[1].lower()
#             if ext not in [".pdf", ".xlsx", ".xls"]:
#                 continue

#             file_path = os.path.join(temp_dir, f.filename)
#             with open(file_path, "wb") as out:
#                 out.write(content)

#             if ext == ".pdf":
#                 docs = PyPDFLoader(file_path).load()
#             else:
#                 docs = UnstructuredExcelLoader(file_path).load()

#             for doc in docs:
#                 doc.metadata["source"] = f.filename
#                 doc.metadata["hash"] = file_hash
#                 doc.metadata["uploaded_at"] = datetime.utcnow().isoformat()

#             all_docs.extend(docs)
#             mark_file_processed(f.filename, file_hash)

#         if not all_docs:
#             return {"message": "No new files processed."}

#         splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
#         chunks = splitter.split_documents(all_docs)

#         PGVector.from_documents(
#             documents=chunks,
#             embedding=embedding_model,
#             collection_name=COLLECTION_NAME,
#             connection_string=PGVECTOR_CONNECTION,
#         )

#         return {"message": "✅ Files embedded in PGVector successfully."}
#     finally:
#         shutil.rmtree(temp_dir)

# @router.post("/ask")
# async def ask_question(question: str = Form(...)):
#     if not question.strip():
#         raise HTTPException(status_code=400, detail="Question cannot be empty.")

#     vector_store = PGVector.from_existing_index(
#         collection_name=COLLECTION_NAME,
#         connection_string=PGVECTOR_CONNECTION,
#         embedding=embedding_model
#     )

#     retriever = vector_store.as_retriever()
#     llm = ChatGroq(groq_api_key=GROQ_API_KEY, model_name="deepseek-r1-distill-llama-70b")

#     qa = RetrievalQA.from_chain_type(
#         llm=llm,
#         chain_type="stuff",
#         retriever=retriever,
#         return_source_documents=True
#     )

#     result = qa.invoke({"query": question})  # ✅ updated to use `invoke`
#     answer = result["result"]
    
#     # Extract and speak only after </think>
#     tts_text = extract_readable_text(answer)
#     if tts_text:
#         speak_text_async(tts_text)

#     return {
#         "answer": answer,
#         "sources": [
#             {"content": doc.page_content, "metadata": doc.metadata}
#             for doc in result["source_documents"]
#         ]
#     }
