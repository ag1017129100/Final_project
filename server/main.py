from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import routers from each backend
from tavily_backend import router as tavily_router
from pgvector_backend import router as pgvector_router
# from qdrant_backend import router as qdrant_router
from ollama_backend import router as ollama_router
# from tavily_backend.router import router as tavily_router
# from pgvector_backend.router import router as pgvector_router
# from qdrant_backend.router import router as qdrant_router
# from ollama_backend.router import router as ollama_router
from milvus_backend import router as milvus_router


app = FastAPI()

# CORS settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers with prefixes
app.include_router(tavily_router, prefix="/tavily")
app.include_router(pgvector_router, prefix="/pgvector")
# app.include_router(qdrant_router, prefix="/qdrant")
app.include_router(ollama_router, prefix="/ollama")
app.include_router(milvus_router, prefix="/milvus")