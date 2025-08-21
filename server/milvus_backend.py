from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Path
from pydantic import BaseModel
from typing import List
import shutil, os, fitz, openpyxl, cv2, xlrd
from PIL import Image
import pytesseract
import torch
from langchain.text_splitter import RecursiveCharacterTextSplitter
from sentence_transformers import SentenceTransformer
from transformers import BlipProcessor, BlipForConditionalGeneration
from pymilvus import connections, Collection, CollectionSchema, FieldSchema, DataType, utility
from docx import Document as DocxDocument
from pptx import Presentation
import groq
import textract  # For .doc support
import threading
from langchain_groq import ChatGroq

# ───────────── Models ─────────────
embedding_model = SentenceTransformer('BAAI/bge-large-en-v1.5')
device = "cuda" if torch.cuda.is_available() else "cpu"
caption_processor = BlipProcessor.from_pretrained("Salesforce/blip-image-captioning-base")
caption_model = BlipForConditionalGeneration.from_pretrained("Salesforce/blip-image-captioning-base").to(device)
groq.api_key = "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"

# ───────────── Milvus Setup ─────────────
EMBED_DIM = 1024
connections.connect(host='localhost', port='19530')

def get_or_create_collection_by_name(collection_name: str) -> Collection:
    if not utility.has_collection(collection_name):
        fields = [
            FieldSchema(name="id", dtype=DataType.INT64, is_primary=True, auto_id=True),
            FieldSchema(name="embedding", dtype=DataType.FLOAT_VECTOR, dim=EMBED_DIM),
            FieldSchema(name="content", dtype=DataType.VARCHAR, max_length=65535),
        ]
        schema = CollectionSchema(fields)
        new_collection = Collection(name=collection_name, schema=schema)
        new_collection.create_index("embedding", {
            "index_type": "IVF_FLAT",
            "metric_type": "COSINE",
            "params": {"nlist": 128}
        })
    else:
        new_collection = Collection(name=collection_name)
    new_collection.load()
    return new_collection

def get_default_collection() -> Collection:
    return get_or_create_collection_by_name("projectdb")

def get_or_create_collection_for_factory(factory_id: str) -> Collection:
    return get_or_create_collection_by_name(f"factory_{factory_id}")

# ───────────── Helpers ─────────────
def get_embedding(text: str):
    return embedding_model.encode(text).tolist()

def insert_into_milvus(content: str, collection: Collection):
    try:
        print(f"🔵 Inserting content into collection: {collection.name}")
        print(f"🔵 Content length: {len(content)} characters")
        
        splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=100)
        chunks = splitter.split_text(content)
        print(f"🔵 Created {len(chunks)} chunks")
        
        safe_chunks = [chunk[:65000] for chunk in chunks]
        print(f"🔵 Safe chunks: {len(safe_chunks)}")
        
        if not safe_chunks:
            print("⚠️ No safe chunks to insert")
            return
            
        print(f"🔵 Creating embeddings for {len(safe_chunks)} chunks...")
        embeddings = [get_embedding(chunk) for chunk in safe_chunks]
        print(f"🔵 Created {len(embeddings)} embeddings")
        
        collection.insert([embeddings, safe_chunks])
        collection.flush()
        collection.load()
        print(f"✅ Inserted {len(safe_chunks)} chunk(s) into Milvus collection: {collection.name}")
    except Exception as e:
        print("❌ Milvus insert error:", e)
        import traceback
        traceback.print_exc()

def generate_caption(image_path):
    try:
        image = Image.open(image_path).convert("RGB")
        inputs = caption_processor(image, return_tensors="pt").to(device)
        output = caption_model.generate(**inputs)
        return caption_processor.decode(output[0], skip_special_tokens=True)
    except Exception as e:
        print("❌ Caption error:", e)
        return ""

def extract_ocr_text(image_path):
    try:
        image = cv2.imread(image_path)
        return pytesseract.image_to_string(image)
    except Exception as e:
        print("❌ OCR error:", e)
        return ""

def process_pdf(file_path, collection):
    doc = fitz.open(file_path)
    all_text = ""
    for page in doc:
        all_text += page.get_text()
        for img_index, img in enumerate(page.get_images(full=True)):
            xref = img[0]
            image_bytes = doc.extract_image(xref)["image"]
            img_path = f"page{page.number}_img{img_index}.png"
            with open(img_path, "wb") as img_file:
                img_file.write(image_bytes)

            caption = generate_caption(img_path)
            ocr = extract_ocr_text(img_path)

            if caption.strip(): insert_into_milvus(caption, collection)
            if ocr.strip(): insert_into_milvus(ocr, collection)
            os.remove(img_path)

    if all_text.strip(): insert_into_milvus(all_text, collection)

def process_xlsx(file_path, collection):
    wb = openpyxl.load_workbook(file_path, data_only=True)
    for sheet in wb.worksheets:
        sheet_text = ""
        for row in sheet.iter_rows(values_only=True):
            row_text = " ".join([str(cell) for cell in row if cell])
            sheet_text += row_text + "\n"
        if sheet_text.strip(): insert_into_milvus(sheet_text, collection)

def process_xls(file_path, collection):
    try:
        book = xlrd.open_workbook(file_path)
        for sheet in book.sheets():
            sheet_text = ""
            for row in range(sheet.nrows):
                row_values = sheet.row_values(row)
                row_text = " ".join([str(cell) for cell in row_values if cell])
                sheet_text += row_text + "\n"
            if sheet_text.strip(): insert_into_milvus(sheet_text, collection)
    except Exception as e:
        print(f"❌ XLS processing error: {e}")

def process_docx(file_path, collection):
    try:
        doc = DocxDocument(file_path)
        full_text = "\n".join([para.text for para in doc.paragraphs if para.text.strip()])
        if full_text.strip(): insert_into_milvus(full_text, collection)
    except Exception as e:
        print("❌ DOCX processing error:", e)

def process_doc(file_path, collection):
    try:
        text = textract.process(file_path).decode('utf-8')
        if text.strip(): insert_into_milvus(text, collection)
    except Exception as e:
        print("❌ DOC processing error:", e)

def process_pptx(file_path, collection):
    try:
        prs = Presentation(file_path)
        text_runs = []
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    text_runs.append(shape.text.strip())
        full_text = "\n".join(text_runs)
        if full_text.strip(): insert_into_milvus(full_text, collection)
    except Exception as e:
        print("❌ PPTX processing error:", e)

# ───────────── API Routes ─────────────
router = APIRouter()

@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    # Backward-compatible global collection endpoint
    collection = get_default_collection()
    results = []
    for file in files:
        try:
            temp_path = f"temp_{file.filename}"
            with open(temp_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)

            ext = file.filename.lower().split('.')[-1]
            if ext == "pdf":
                process_pdf(temp_path, collection)
            elif ext == "xlsx":
                process_xlsx(temp_path, collection)
            elif ext == "xls":
                process_xls(temp_path, collection)
            elif ext == "docx":
                process_docx(temp_path, collection)
            elif ext == "doc":
                process_doc(temp_path, collection)
            elif ext == "pptx":
                process_pptx(temp_path, collection)
            elif ext in ["png", "jpg", "jpeg"]:
                ocr_text = extract_ocr_text(temp_path)
                caption = generate_caption(temp_path)
                if ocr_text.strip(): insert_into_milvus(ocr_text, collection)
                if caption.strip(): insert_into_milvus(caption, collection)
            else:
                raise ValueError(f"Unsupported file type: {ext}")

            os.remove(temp_path)
            results.append({"filename": file.filename, "status": "success"})
        except Exception as e:
            results.append({"filename": file.filename, "error": str(e), "status": "failed"})

    return {"results": results}

# ───────────── Query Endpoint ─────────────
@router.post("/ask")
async def ask_query(question: str = Form(...)):
    try:
        query = question.strip()
        if not query:
            raise HTTPException(status_code=400, detail="Question cannot be empty.")

        

        # 🧠 Embed the query
        query_embedding = get_embedding(query)
        

        # 🔍 Milvus vector similarity search
        collection = get_default_collection()
        results = collection.search(
            data=[query_embedding],
            anns_field="embedding",
            param={"metric_type": "COSINE", "params": {"nprobe": 10}},
            limit=3,
            output_fields=["content"]
        )
        

        if not results or not results[0]:
            raise HTTPException(status_code=404, detail="No relevant documents found.")

        # 📚 Prepare context for the LLM
        context = "\n\n".join([hit.entity.get("content") for hit in results[0]])

        # 🤖 Call Groq LLM
        llm = ChatGroq(
            groq_api_key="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",
            model_name="deepseek-r1-distill-llama-70b"
        )

        # 🔗 Construct question + context
        prompt = f"""You are a helpful assistant. Based on the following context, answer the user's question.

User Question: {query}

Relevant Context:
{context}
"""

        # 💬 Get answer from model
        answer = llm.invoke(prompt)
       
        # 🧹 Clean up <think> block if present
        cleaned = answer.content
        if cleaned.startswith("<think>"):
            cleaned = cleaned.split("</think>")[-1].strip()

        return {
            "answer": cleaned,
            "sources": [
                {
                    "page_content": hit.entity.get("content"),
                    "metadata": {
                        "score": hit.distance,
                        "query": query
                    }
                }
                for hit in results[0]
            ]
        }

    except Exception as e:
        print("❌ Backend error:", str(e))
        raise HTTPException(status_code=500, detail=str(e))

# ───────────── Factory-scoped Endpoints ─────────────
@router.post("/{factory_id}/upload")
async def upload_files_for_factory(factory_id: str = Path(...), files: List[UploadFile] = File(...)):
    print(f"🔵 Upload request for factory: {factory_id}")
    print(f"🔵 Number of files: {len(files)}")
    
    collection = get_or_create_collection_for_factory(factory_id)
    print(f"🔵 Using collection: {collection.name}")
    
    results = []
    for file in files:
        try:
            print(f"🔵 Processing file: {file.filename}")
            temp_path = f"temp_{file.filename}"
            with open(temp_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)

            ext = file.filename.lower().split('.')[-1]
            print(f"🔵 File extension: {ext}")
            
            if ext == "pdf":
                process_pdf(temp_path, collection)
            elif ext == "xlsx":
                process_xlsx(temp_path, collection)
            elif ext == "xls":
                process_xls(temp_path, collection)
            elif ext == "docx":
                process_docx(temp_path, collection)
            elif ext == "doc":
                process_doc(temp_path, collection)
            elif ext == "pptx":
                process_pptx(temp_path, collection)
            elif ext in ["png", "jpg", "jpeg"]:
                ocr_text = extract_ocr_text(temp_path)
                caption = generate_caption(temp_path)
                if ocr_text.strip(): insert_into_milvus(ocr_text, collection)
                if caption.strip(): insert_into_milvus(caption, collection)
            else:
                raise ValueError(f"Unsupported file type: {ext}")

            os.remove(temp_path)
            results.append({"filename": file.filename, "status": "success"})
            print(f"✅ Successfully processed: {file.filename}")
        except Exception as e:
            print(f"❌ Error processing {file.filename}: {str(e)}")
            results.append({"filename": file.filename, "error": str(e), "status": "failed"})
    
    print(f"🔵 Upload results: {results}")
    return {"results": results}

@router.post("/{factory_id}/ask")
async def ask_query_for_factory(factory_id: str = Path(...), question: str = Form(...)):
    try:
        query = question.strip()
        if not query:
            raise HTTPException(status_code=400, detail="Question cannot be empty.")

        query_embedding = get_embedding(query)
        collection = get_or_create_collection_for_factory(factory_id)
        results = collection.search(
            data=[query_embedding],
            anns_field="embedding",
            param={"metric_type": "COSINE", "params": {"nprobe": 10}},
            limit=3,
            output_fields=["content"]
        )

        if not results or not results[0]:
            raise HTTPException(status_code=404, detail="No relevant documents found.")

        context = "\n\n".join([hit.entity.get("content") for hit in results[0]])
        llm = ChatGroq(
            groq_api_key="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",
            model_name="deepseek-r1-distill-llama-70b"
        )
        prompt = f"User Question: {query}\n\nRelevant Context:\n{context}"
        answer = llm.invoke(prompt).content
        return {
            "answer": answer,
            "sources": [
                {"page_content": hit.entity.get("content"), "metadata": {"score": hit.distance}}
                for hit in results[0]
            ]
        }
    except Exception as e:
        print("❌ Backend error:", str(e))
        raise HTTPException(status_code=500, detail=str(e))









