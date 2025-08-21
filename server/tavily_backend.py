# import os
# import threading
# import queue
# import re
# from dotenv import load_dotenv
# from fastapi import APIRouter, FastAPI
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from tavily import TavilyClient
# from langchain_groq import ChatGroq
# from langchain_core.messages import HumanMessage
# import pyttsx3

# # Load environment variables
# load_dotenv()

# router = APIRouter()

# class QueryInput(BaseModel):
#     query: str

# tavily = TavilyClient(api_key=os.getenv("TAVILY_API_KEY"))
# llm = ChatGroq(
#     groq_api_key=os.getenv("GROQ_API_KEY"),
#     model_name="llama3-70b-8192"
# )

# # TTS setup with queue
# tts_engine = pyttsx3.init()
# tts_queue = queue.Queue()

# def clean_text_for_tts(text: str) -> str:
#     return re.sub(r'[*#@]', '', text)

# def tts_loop():
#     while True:
#         text = tts_queue.get()
#         if text is None:
#             break  # Sentinel value to shut down the thread
#         cleaned = clean_text_for_tts(text)
#         tts_engine.say(cleaned)
#         tts_engine.runAndWait()
#         tts_queue.task_done()

# # Start the TTS background thread
# tts_thread = threading.Thread(target=tts_loop, daemon=True)
# tts_thread.start()

# # Speak text by putting it in the queue
# def speak_text_async(text: str):
#     tts_queue.put(text)

# def perform_web_search(query: str):
#     results = tavily.search(query=query, max_results=5)
#     return results["results"]

# async def process_results(query: str, search_results: list):
#     sources = []
#     context_text = "\n".join([r["content"] for r in search_results])

#     for result in search_results:
#         sources.append(result["url"])

#     prompt = f"""
# You are a repair assistant.

# From the following context, extract:
# 1. Tools or Spare Parts needed
# 2. Step-by-Step Fix Plan
# 3. Preventive Measures

# Context:
# {context_text}

# Return in structured markdown.
# """

#     response = llm.invoke([HumanMessage(content=prompt)])
#     summary = response.content

#     speak_text_async(summary)

#     return summary, sources

# @router.post("/search")
# async def search_handler(input: QueryInput):
#     try:
#         search_results = perform_web_search(input.query)
#         summary, sources = await process_results(input.query, search_results)

#         return {
#             "summary": summary,
#             "sources": sources
#         }

#     except Exception as e:
#         return {"error": str(e)}

# ai_repair_agent_model.py

# """
# Model Architecture for Hybrid AI Repair Assistant
# This file models each functional step based on:
# 1. UI Input
# 2. LangGraph ReAct Agent Reasoning
# 3. Tavily Tool Invocation
# 4. LLaMA3 Reasoning with Context + Memory
# 5. TTS Feedback
# 6. Memory Update
# """

# # -------------------------- Imports --------------------------
# import os
# import threading
# import queue
# import re
# from dotenv import load_dotenv
# from fastapi import FastAPI, Request
# from fastapi.responses import HTMLResponse
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from langchain_core.messages import HumanMessage
# from langgraph.prebuilt import create_react_agent
# from langchain.memory import ConversationBufferMemory
# from langchain_groq import ChatGroq
# from langchain_community.tools.tavily_search import TavilySearchResults
# import pyttsx3

# # -------------------------- Load Env --------------------------
# load_dotenv()

# # -------------------------- Step 1: User Inputs Query via UI --------------------------


# # -------------------------- Step 2: LangGraph ReAct Agent Setup --------------------------
# memory = ConversationBufferMemory(memory_key="chat_history", return_messages=True)

# tavily = TavilySearchResults(max_results=5)
# # tool_executor = ToolExecutor([tavily])

# llm = ChatGroq(
#     groq_api_key=os.getenv("GROQ_API_KEY"),
#     model_name="llama3-70b-8192"
# )

# agent_executor = create_react_agent(
#     model=llm,
#     tools=[tavily],
#     memory=memory,
    
# )

# # -------------------------- Step 3: Tavily Tool is Called (within Agent) --------------------------
# # Automatically triggered by the agent when it detects a need for external search.
# # Tavily search results are injected into the conversation context as part of the LangGraph execution.

# # -------------------------- Step 4: LLaMA3 Processes with Memory & Context --------------------------
# # Agent auto-generates prompt internally similar to:
# # """
# # You are a helpful repair assistant.
# # Based on the following context from Tavily search and your internal knowledge,
# # extract:
# # 1. Tools or Parts Needed
# # 2. Step-by-Step Fix Plan
# # 3. Preventive Tips
# # Context:
# # - Article 1...
# # - Article 2...
# # """

# # -------------------------- Step 5: Final Answer is Returned + Spoken --------------------------
# tts_engine = pyttsx3.init()
# tts_queue = queue.Queue()

# def clean(text):
#     return re.sub(r'[\*#@]', '', text)

# def tts_worker():
#     while True:
#         text = tts_queue.get()
#         if text is None:
#             break
#         tts_engine.say(clean(text))
#         tts_engine.runAndWait()
#         tts_queue.task_done()


# def speak_async(text):
#     tts_queue.put(text)

# threading.Thread(target=tts_worker, daemon=True).start()

# # -------------------------- Step 6: Memory is Updated Automatically --------------------------
# # LangGraph Memory stores history per user session. This enables the assistant to answer follow-ups like:
# # "What if I don’t have plumber’s tape?"

# # -------------------------- FastAPI Server --------------------------
# app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# class QueryInput(BaseModel):
#     query: str



# @app.post("/query")
# async def handle_query(input: QueryInput):
#     try:
#         messages = [HumanMessage(content=input.query)]
#         full_response = ""
#         async for chunk in agent_executor.astream({"messages": messages}):
#             if "agent" in chunk:
#                 for msg in chunk["agent"]["messages"]:
#                     if msg.content:
#                         full_response += msg.content
#         speak_async(full_response)
#         return {"response": full_response}
#     except Exception as e:
#         return {"error": str(e)}
# -------------------------- Imports --------------------------
import os
import threading
import queue
import re
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_core.messages import HumanMessage
from langgraph.prebuilt import create_react_agent
from langchain.memory import ConversationBufferMemory
from langchain_groq import ChatGroq
from langchain_community.tools.tavily_search import TavilySearchResults
import pyttsx3

# -------------------------- Load Env --------------------------
load_dotenv()

# -------------------------- LLM + Tool Setup --------------------------
memory = ConversationBufferMemory(memory_key="chat_history", return_messages=True)

llm = ChatGroq(
    groq_api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama3-70b-8192"
)

tavily = TavilySearchResults(max_results=5)

agent_executor = create_react_agent(
    model=llm,
    tools=[tavily]
)

# -------------------------- TTS Engine Setup --------------------------
# tts_engine = pyttsx3.init()
# tts_queue = queue.Queue()
# tts_enabled = threading.Event()
# tts_enabled.set()  # Enabled by default

# def clean_text(text):
#     return re.sub(r'[\*#@]', '', text)

# def tts_worker():
#     while True:
#         text = tts_queue.get()
#         if text is None:
#             break

#         if tts_enabled.is_set():
#             cleaned = clean_text(text)
#             tts_engine.say(cleaned)
#             tts_engine.runAndWait()

#         tts_queue.task_done()

# def speak_async(text):
#     if text:
#         tts_queue.put(text)

# threading.Thread(target=tts_worker, daemon=True).start()


tts_engine = pyttsx3.init()
tts_queue = queue.Queue()

def clean_text_for_tts(text: str) -> str:
    return re.sub(r'[\*#@]', '', text).strip()

def tts_worker():
    while True:
        text = tts_queue.get()
        if text is None:
            break  # Shutdown signal

        cleaned = clean_text_for_tts(text)
        if cleaned:
            try:
                tts_engine.stop()  # Ensure any previous speaking is stopped
                tts_engine.say(cleaned)
                tts_engine.runAndWait()
            except Exception as e:
                print("TTS error:", e)

        tts_queue.task_done()

def speak_async(text: str):
    tts_queue.put(text)

# Start the TTS thread only once at server startup
tts_thread = threading.Thread(target=tts_worker, daemon=True)
tts_thread.start()




# -------------------------- FastAPI Setup --------------------------
# app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],  # Or specify your frontend origin
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )
router = APIRouter()

# -------------------------- Models --------------------------
class QueryInput(BaseModel):
    query: str

# -------------------------- Endpoints --------------------------
from fastapi import status
import logging

@router.post("/query")
async def handle_query(input: QueryInput):
    try:
        messages = [HumanMessage(content=input.query)]
        full_response = ""

        async for chunk in agent_executor.astream({"messages": messages}):
            if "agent" in chunk:
                for msg in chunk["agent"]["messages"]:
                    if msg.content:
                        full_response += msg.content

        speak_async(full_response)
        return {"response": full_response}

    except Exception as e:
        error_message = str(e)
        logging.error(f"/query error: {error_message}")
        if "Service unavailable" in error_message or "503" in error_message:
            # Service unavailable from Groq/Tavily
            from fastapi.responses import JSONResponse
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"error": "Service temporarily unavailable. Please try again later."}
            )
        # Other errors
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"error": "Internal server error. Please contact support if this persists.", "details": error_message}
        )

# @app.post("/stop")
# def stop_speaking():
#     tts_enabled.clear()
#     tts_engine.stop()
#     return {"status": "TTS disabled"}

# @app.post("/start")
# def start_speaking():
#     tts_enabled.set()
#     return {"status": "TTS enabled"}