from fastapi import APIRouter, FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import os
import shutil
import fitz  # PyMuPDF
import pandas as pd
from tempfile import NamedTemporaryFile
from uuid import uuid4
from dotenv import load_dotenv

# LangChain & LLM/RAG-related imports
from langchain_ollama import OllamaEmbeddings, ChatOllama
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.vectorstores import Chroma  # ✅ CORRECT import for .persist()
from langchain.agents import initialize_agent, AgentType
from langchain_core.prompts import PromptTemplate
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.tools import tool

# Load environment variables
load_dotenv()

# Initialize FastAPI app
# app = FastAPI()
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )
router = APIRouter()


# Embedding and vector store setup
embedding_model = OllamaEmbeddings(model=os.getenv("EMBEDDING_MODEL"))
persist_dir = os.getenv("DATABASE_LOCATION", "./db")
collection_name = os.getenv("COLLECTION_NAME", "rag_store")

vector_store = Chroma(
    collection_name=collection_name,
    embedding_function=embedding_model,
    persist_directory=persist_dir,
)

text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)

# Prompt template
prompt = PromptTemplate.from_template("""
You are a helpful assistant. You will be provided with a query and chat history.
Your task is to retrieve relevant information using the tool 'retrieve'.

Query: {input}
Chat history: {chat_history}
Scratchpad: {agent_scratchpad}

Format:
<Answer>
Source: <source_url>
""")

# Tool for agent
@tool
def retrieve(query: str):
    """Retrieve information related to a query."""
    docs = vector_store.similarity_search(query, k=2)
    result = ""
    for doc in docs:
        result += f"Source: {doc.metadata['source']}\nContent: {doc.page_content}\n\n"
    return result

tools = [retrieve]

llm = ChatOllama(model=os.getenv("CHAT_MODEL"))

agent_executor = initialize_agent(
    tools,
    llm,
    agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
    verbose=True,
)

# ---------- Utility Functions ----------

def extract_text_from_pdf(file_path):
    text = ""
    with fitz.open(file_path) as doc:
        for page in doc:
            text += page.get_text()
    return text

def extract_text_from_xlsx(file_path):
    df = pd.read_excel(file_path)
    return df.astype(str).apply(lambda x: ' '.join(x), axis=1).str.cat(sep='\n')

def store_in_vectorstore(raw_text, source):
    docs = text_splitter.create_documents([raw_text], metadatas=[{"source": source}])
    ids = [str(uuid4()) for _ in docs]
    vector_store.add_documents(documents=docs, ids=ids)
    vector_store.persist()  # ✅ Will now work correctly

# ---------- API Routes ----------

@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    processed = []
    skipped = []

    for file in files:
        suffix = os.path.splitext(file.filename)[-1].lower()
        with NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            shutil.copyfileobj(file.file, temp_file)
            file_path = temp_file.name

        try:
            if suffix == ".pdf":
                text = extract_text_from_pdf(file_path)
            elif suffix in [".xlsx", ".xls"]:
                text = extract_text_from_xlsx(file_path)
            else:
                skipped.append(file.filename)
                continue

            store_in_vectorstore(text, source=file.filename)
            processed.append(file.filename)

        except Exception as e:
            skipped.append(file.filename)
            print(f"❌ Failed to process {file.filename}: {e}")

    return {
        "message": f"✅ Uploaded {len(processed)} file(s).",
        "processed": processed,
        "skipped": skipped
    }

class Query(BaseModel):
    question: str
    history: List[str] = []

@router.post("/query")
async def query_model(query: Query):
    messages = [HumanMessage(m) if i % 2 == 0 else AIMessage(m)
                for i, m in enumerate(query.history)]
    result = agent_executor.invoke({
        "input": query.question,
        "chat_history": messages
    })
    return {"response": result["output"]}




















# import os
# import io
# import fitz  # PyMuPDF
# import pandas as pd
# from fastapi import FastAPI, UploadFile, File, Form
# from fastapi.middleware.cors import CORSMiddleware
# from llama_index.core import VectorStoreIndex, Document
# from llama_index.embeddings.ollama import OllamaEmbedding
# from llama_index.llms.ollama import Ollama
# from llama_index.vector_stores.chroma import ChromaVectorStore
# from llama_index.core.node_parser import SentenceSplitter
# from llama_index.core.storage import StorageContext
# from llama_index.core.settings import Settings
# import chromadb

# # =======================
# # FastAPI App Setup
# # =======================

# app = FastAPI()

# # Enable CORS (adjust in production)
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # =======================
# # Configuration
# # =======================

# OLLAMA_EMBEDDING_MODEL = "mxbai-embed-large"
# OLLAMA_LLM_MODEL = "llama3"
# CHROMA_PERSIST_DIR = "./storage"

# # =======================
# # Embedding + LLM setup
# # =======================

# embed_model = OllamaEmbedding(model_name=OLLAMA_EMBEDDING_MODEL)
# llm = Ollama(model=OLLAMA_LLM_MODEL)

# # Use new Settings (instead of deprecated ServiceContext)
# Settings.embed_model = embed_model
# Settings.llm = llm

# # =======================
# # Setup Chroma Vector Store
# # =======================

# # Local Chroma DB storage
# chroma_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)

# # Proper initialization using `from_client` (fixes port=None error)
# chroma_store = ChromaVectorStore.from_client(
#     client=chroma_client,
#     collection_name="rag-docs"
# )

# # Storage context
# storage_context = StorageContext.from_defaults(vector_store=chroma_store)

# # =======================
# # Helper: Extract Text
# # =======================

# def extract_text(file: UploadFile) -> str:
#     content = file.file.read()

#     if file.filename.endswith(".pdf"):
#         doc = fitz.open(stream=content, filetype="pdf")
#         return "\n".join([page.get_text() for page in doc])

#     elif file.filename.endswith(".xlsx"):
#         df = pd.read_excel(io.BytesIO(content))
#         return df.to_string(index=False)

#     else:
#         raise ValueError("Unsupported file format. Only PDF and XLSX supported.")

# # =======================
# # Upload Endpoint
# # =======================

# @app.post("/upload")
# async def upload_file(file: UploadFile = File(...), title: str = Form(...)):
#     try:
#         # 1. Extract content
#         text = extract_text(file)

#         # 2. Wrap into LlamaIndex Document
#         doc = Document(text=text, metadata={"title": title})

#         # 3. Optional: Chunking
#         splitter = SentenceSplitter(chunk_size=512, chunk_overlap=64)
#         nodes = splitter.get_nodes_from_documents([doc])

#         # 4. Index and embed
#         index = VectorStoreIndex.from_documents(
#             [doc],
#             storage_context=storage_context,
#             show_progress=True
#         )

#         return {"message": f"'{title}' indexed successfully."}

#     except Exception as e:
#         return {"error": str(e)}

# # =======================
# # Query Endpoint
# # =======================

# @app.post("/query")
# async def query_index(query: str = Form(...)):
#     try:
#         # Load index from Chroma store
#         index = VectorStoreIndex.from_vector_store(
#             storage_context.vector_store
#         )

#         query_engine = index.as_query_engine()
#         response = query_engine.query(query)

#         return {"response": str(response)}

#     except Exception as e:
#         return {"error": str(e)}
