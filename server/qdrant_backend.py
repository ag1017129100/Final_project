



import os
import tempfile
import shutil
import hashlib
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
from dotenv import load_dotenv

from langchain_community.document_loaders import PyPDFLoader, UnstructuredExcelLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from fastapi import APIRouter
from langchain_qdrant import Qdrant
import qdrant_client
from qdrant_client.http.models import PointStruct

from langchain.chains import RetrievalQA
from langchain_groq import ChatGroq

load_dotenv()

# Env variables
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
QDRANT_URL = os.getenv("QDRANT_URL")  # e.g., "http://localhost:6333"
COLLECTION_NAME = "QdrantCollection"

router = APIRouter()

# app = FastAPI()

# # Enable CORS for frontend clients
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# Initialize embedding model
embedding_model = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")

# Initialize Qdrant client
qdrant_client_instance = qdrant_client.QdrantClient(url=QDRANT_URL)


def get_file_hash(file_bytes: bytes) -> str:
    return hashlib.sha256(file_bytes).hexdigest()


def file_already_processed(file_hash: str) -> bool:
    """
    Checks if file hash is stored in 'file_uploads' collection.
    """
    try:
        res = qdrant_client_instance.scroll(
            collection_name="file_uploads",
            scroll_filter={"must": [{"key": "filehash", "match": {"value": file_hash}}]},
            limit=1,
        )
        return bool(res[0])
    except Exception:
        return False  # Collection may not exist yet


def mark_file_processed(filename: str, file_hash: str):
    """
    Stores a dummy vector with metadata in 'file_uploads' collection to mark file processed.
    """
    try:
        try:
            qdrant_client_instance.create_collection(
                collection_name="file_uploads",
                vectors_config={"size": 1, "distance": "Cosine"},
                optimizers_config={"default_segment_number": 1},
            )
        except Exception:
            # Collection already exists
            pass

        qdrant_client_instance.upsert(
            collection_name="file_uploads",
            points=[
                PointStruct(
                    id=int(hashlib.md5(file_hash.encode()).hexdigest(), 16) % (10**9),
                    vector=[1.0],  # dummy vector
                    payload={
                        "filename": filename,
                        "filehash": file_hash,
                        "uploaded_at": datetime.utcnow().isoformat(),
                    },
                )
            ],
        )
    except Exception as e:
        print("Warning: failed to mark file as processed:", e)


@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    """
    Upload PDF/Excel files, deduplicate by hash,
    chunk, embed, and store vectors in Qdrant.
    """
    temp_dir = tempfile.mkdtemp()
    all_docs = []
    try:
        for f in files:
            content = await f.read()
            file_hash = get_file_hash(content)

            if file_already_processed(file_hash):
                # Skip duplicates
                continue

            ext = os.path.splitext(f.filename)[1].lower()
            if ext not in [".pdf", ".xlsx", ".xls"]:
                # Only support pdf and excel files
                continue

            file_path = os.path.join(temp_dir, f.filename)
            with open(file_path, "wb") as out_f:
                out_f.write(content)

            # Load documents by file type
            if ext == ".pdf":
                docs = PyPDFLoader(file_path).load()
            else:
                docs = UnstructuredExcelLoader(file_path).load()

            # Add metadata
            for doc in docs:
                doc.metadata["source"] = f.filename
                doc.metadata["hash"] = file_hash
                doc.metadata["uploaded_at"] = datetime.utcnow().isoformat()

            all_docs.extend(docs)
            mark_file_processed(f.filename, file_hash)

        if not all_docs:
            return {"message": "No new files processed."}

        # Split into chunks
        splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
        chunks = splitter.split_documents(all_docs)

        # Create Qdrant collection if missing
        try:
            qdrant_client_instance.get_collection(COLLECTION_NAME)
        except Exception:
            emb_dim = len(embedding_model.embed_documents(["test"])[0])
            qdrant_client_instance.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config={"size": emb_dim, "distance": "Cosine"},
            )

        # Store doc chunks in Qdrant
        Qdrant.from_documents(
            documents=chunks,
            embedding=embedding_model,
            collection_name=COLLECTION_NAME,
            client=qdrant_client_instance,  # pass client here
        )

        return {"message": "✅ Files embedded in Qdrant successfully."}
    finally:
        shutil.rmtree(temp_dir)


@router.post("/ask")
async def ask_question(question: str = Form(...)):
    """
    Retrieves relevant vectors, runs LLM chain for answer,
    returns answer + sources.
    """
    if not question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    vector_store = Qdrant(
        client=qdrant_client_instance,
        collection_name=COLLECTION_NAME,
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

    result = qa({"query": question})

    return {
        "answer": result["result"],
        "sources": [
            {"content": doc.page_content, "metadata": doc.metadata}
            for doc in result["source_documents"]
        ],
    }
