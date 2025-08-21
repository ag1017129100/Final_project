# # === rag_chain.py ===

# import os
# import locale
# from dotenv import load_dotenv
# import weaviate
# from langchain.vectorstores import Weaviate as LangchainWeaviate
# from langchain.embeddings import HuggingFaceEmbeddings
# from langchain.document_loaders import (
#     PyPDFLoader,
#     UnstructuredWordDocumentLoader,
#     UnstructuredExcelLoader
# )
# from langchain.text_splitter import RecursiveCharacterTextSplitter
# from langchain.prompts import ChatPromptTemplate
# from langchain.schema.runnable import RunnablePassthrough
# from langchain.schema.output_parser import StrOutputParser
# from langchain.llms import HuggingFaceHub

# # Fix encoding
# locale.getpreferredencoding = lambda: "UTF-8"

# # Load environment variables
# load_dotenv()


# def load_documents(file_path: str):
#     if file_path.endswith(".pdf"):
#         loader = PyPDFLoader(file_path, extract_images=True)
#     elif file_path.endswith(".docx"):
#         loader = UnstructuredWordDocumentLoader(file_path)
#     elif file_path.endswith(".xlsx"):
#         loader = UnstructuredExcelLoader(file_path)
#     else:
#         raise ValueError("Unsupported file type. Only .pdf, .docx, .xlsx are supported.")
#     return loader.load()


# def create_rag_chain(file_paths: list):
#     weaviate_url = os.environ.get("WEAVIATE_URL")
#     weaviate_key = os.environ.get("WEAVIATE_API_KEY")
#     hf_token = os.environ.get("HUGGINGFACEHUB_API_TOKEN")

#     if not weaviate_url or not weaviate_key or not hf_token:
#         raise ValueError("One or more required environment variables are missing.")

#     client = weaviate.Client(
#         url=weaviate_url,
#         auth_client_secret=weaviate.AuthApiKey(weaviate_key)
#     )

#     embeddings = HuggingFaceEmbeddings(
#         model_name="sentence-transformers/all-mpnet-base-v2"
#     )

#     all_docs = []
#     for file_path in file_paths:
#         docs = load_documents(file_path)
#         all_docs.extend(docs)

#     text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
#     split_docs = text_splitter.split_documents(all_docs)

#     vector_db = LangchainWeaviate.from_documents(
#         split_docs,
#         embeddings,
#         client=client,
#         by_text=False
#     )

#     prompt_template = """
#     You are an assistant for question-answering tasks.
#     Use the following pieces of retrieved context to answer the question.
#     If you don't know the answer, just say that you don't know.
#     Use ten sentences maximum and keep the answer concise.
#     Question: {question}
#     Context: {context}
#     Answer:
#     """
#     prompt = ChatPromptTemplate.from_template(prompt_template)

#     model = HuggingFaceHub(
#         huggingfacehub_api_token=hf_token,
#         repo_id="mistralai/Mistral-7B-Instruct-v0.1",
#         model_kwargs={"temperature": 1, "max_length": 180}
#     )

#     retriever = vector_db.as_retriever()
#     output_parser = StrOutputParser()

#     rag_chain = (
#         {"context": retriever, "question": RunnablePassthrough()}
#         | prompt
#         | model
#         | output_parser
#     )

#     return rag_chain


# === rag_chain.py ===

import os
import locale
from dotenv import load_dotenv
import weaviate
from langchain.vectorstores import Weaviate as LangchainWeaviate
from langchain.embeddings import HuggingFaceEmbeddings
from langchain.document_loaders import (
    PyPDFLoader,
    UnstructuredWordDocumentLoader,
    UnstructuredExcelLoader
)
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.prompts import ChatPromptTemplate
from langchain.schema.runnable import RunnablePassthrough
from langchain.schema.output_parser import StrOutputParser
from langchain.llms import HuggingFaceHub

# Fix encoding
locale.getpreferredencoding = lambda: "UTF-8"

# Load environment variables
load_dotenv()

def load_documents(file_path: str):
    if file_path.endswith(".pdf"):
        loader = PyPDFLoader(file_path, extract_images=True)
    elif file_path.endswith(".docx"):
        loader = UnstructuredWordDocumentLoader(file_path)
    elif file_path.endswith(".xlsx"):
        loader = UnstructuredExcelLoader(file_path)
    else:
        raise ValueError("Unsupported file type. Only .pdf, .docx, .xlsx are supported.")
    return loader.load()

def create_rag_chain(file_paths: list):
    weaviate_url = os.environ.get("WEAVIATE_URL")
    weaviate_key = os.environ.get("WEAVIATE_API_KEY")
    hf_token = os.environ.get("HUGGINGFACEHUB_API_TOKEN")

    if not weaviate_url or not weaviate_key or not hf_token:
        raise ValueError("One or more required environment variables are missing.")

    client = weaviate.Client(
        url=weaviate_url,
        auth_client_secret=weaviate.AuthApiKey(weaviate_key)
    )

    embeddings = HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-mpnet-base-v2"
    )

    all_docs = []
    for file_path in file_paths:
        docs = load_documents(file_path)
        all_docs.extend(docs)

    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
    split_docs = text_splitter.split_documents(all_docs)

    vector_db = LangchainWeaviate.from_documents(
        split_docs,
        embeddings,
        client=client,
        by_text=False
    )

    prompt_template = """
    You are an assistant for question-answering tasks.
    Use the following pieces of retrieved context to answer the question.
    If you don't know the answer, just say that you don't know.
    Use ten sentences maximum and keep the answer concise.
    Question: {question}
    Context: {context}
    Answer:
    """
    prompt = ChatPromptTemplate.from_template(prompt_template)

    model = HuggingFaceHub(
        huggingfacehub_api_token=hf_token,
        repo_id="mistralai/Mistral-7B-Instruct-v0.1",
        model_kwargs={"temperature": 1, "max_length": 180}
    )

    retriever = vector_db.as_retriever()
    output_parser = StrOutputParser()

    rag_chain = (
        {"context": retriever, "question": RunnablePassthrough()}
        | prompt
        | model
        | output_parser
    )

    return rag_chain
