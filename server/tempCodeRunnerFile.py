import os
from langchain_community.vectorstores.pgvector import PGVector
from langchain_community.embeddings import OllamaEmbeddings
from langchain_community.document_loaders import TextLoader, DirectoryLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from dotenv import load_dotenv

load_dotenv()

# Init embedding model
embedding_model = "gemma:2b"
embedding = OllamaEmbeddings(model=embedding_model)

# Load documents from directory
loader = DirectoryLoader("./data", glob="**/*.txt", loader_cls=TextLoader)
documents = loader.load()

# Split into chunks
text_splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=100)
docs = text_splitter.split_documents(documents)

# Store to PGVector
CONNECTION_STRING = "postgresql+psycopg://postgres:PostLearn3689@localhost:5432/data"
COLLECTION_NAME = "langchain_pg_embedding"

vectorstore = PGVector.from_documents(
    documents=docs,
    embedding=embedding,
    collection_name=COLLECTION_NAME,
    connection_string=CONNECTION_STRING,
)