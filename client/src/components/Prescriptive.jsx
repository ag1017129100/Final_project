
// Importing React and hooks for state management
import React, { useState } from "react";
// useLocation is used to get the current URL path
import { useLocation } from "wouter";
// axios is used to make HTTP requests to the backend (API calls)
import axios from "axios";
// Importing icons for UI buttons
import { Paperclip, Send, UploadCloud, ArrowLeft } from "lucide-react";
// Importing custom components for chat and search
import ChatModel from "./ChatModel";
import SearchForm from "./SearchForm";


function Prescriptive() {
  // Get the current URL location (used to extract factory ID if present)
  const [location] = useLocation();
  // Extract factory ID from the URL if available
  const factoryMatch = location.match(/^\/factories\/([^\/]+)\/prescriptive$/);
  const factoryId = factoryMatch ? factoryMatch[1] : null;

  // State to track which database to use (structured or unstructured)
  const [vectorDB, setVectorDB] = useState("milvus");
  // State to store files selected for upload
  const [files, setFiles] = useState([]);
  // State to show uploading status
  const [uploading, setUploading] = useState(false);
  // State to show upload success
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // State for the user's question
  const [question, setQuestion] = useState("");
  // State for the answer from the backend
  const [answer, setAnswer] = useState("");
  // State for sources returned with the answer
  const [sources, setSources] = useState([]);
  // State to show if a question is being processed
  const [querying, setQuerying] = useState(false);

  // (Unused in this UI, but could be for repair assistant)
  const [repairQuery, setRepairQuery] = useState("");
  const [repairAnswer, setRepairAnswer] = useState("");
  const [repairSources, setRepairSources] = useState([]);
  const [repairing, setRepairing] = useState(false);

  // Decide which backend URL to use based on selected database and factory
  // This is where the API endpoint is chosen for file upload and question answering
  const backendURL =
    vectorDB === "pgvector"
      ? "http://localhost:8001/pgvector" // Structured DB
      : factoryId
        ? `http://localhost:8001/milvus/${factoryId}` // Unstructured DB for a specific factory
        : "http://localhost:8001/milvus"; // Unstructured DB (general)

  // Handle file upload to the backend
  // This function is called when the user clicks the Upload button
  const handleUpload = async () => {
    // If no files are selected, show an alert
    if (!files || files.length === 0) {
      alert("Please select files first");
      return;
    }

    // Prepare the files for upload
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    setUploading(true);
    setUploadSuccess(false);

    try {
      // API CALL: Send files to backend for upload and processing
      // Endpoint: `${backendURL}/upload` (e.g., /milvus/upload or /pgvector/upload)
      const response = await axios.post(`${backendURL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      // If upload is successful, show success and clear files
      setUploadSuccess(true);
      setFiles([]);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err) {
      // If upload fails, show error
      alert("❌ Upload failed: " + (err.response?.data?.detail || err.message));
    } finally {
      setUploading(false);
    }
  };

  // Handle asking a question to the backend
  // This function is called when the user clicks the Send button
  const handleAsk = async () => {
    // If question is empty, show an alert
    if (!question.trim()) {
      alert("Please enter a question.");
      return;
    }

    setQuerying(true);
    try {
      // API CALL: Send question to backend for answer
      // Endpoint: `${backendURL}/ask` (e.g., /milvus/ask or /pgvector/ask)
      const response = await axios.post(
        `${backendURL}/ask`,
        {
          question: question,
        },
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );
      // Set the answer and sources from the backend response
      setAnswer(response.data.answer);
      setSources(response.data.sources || []);
    } catch (err) {
      // If question fails, show error
      alert("❌ Error fetching answer: " + err.message);
    } finally {
      setQuerying(false);
    }
  };

  // Handle pressing Enter in the textarea to send the question
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!querying) handleAsk();
    }
  };

  // Handle file selection from the file input
  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  // Remove a file from the selected files list
  const removeFile = (index) => {
    const updatedFiles = [...files];
    updatedFiles.splice(index, 1);
    setFiles(updatedFiles);
  };

  return (
    // Main app container
    <div className="app-container animate-fade-in">
      <main className="main-content pt-0">
        {/* Back button to return to previous page */}
        <button
          className="inline-flex items-center gap-2 px-3 py-2 mb-4 rounded-xl bg-white/10 text-white hover:bg-white/15"
          onClick={() => window.history.back()}
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Left column: 3D model and repair assistant */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            {/* ChatModel shows a 3D model or chat interface */}
            <div className="glass-card rounded-2xl p-4">
              <ChatModel />
            </div>

            {/* SearchForm is a repair assistant powered by Tavily AI */}
            <SearchForm />
          </div>

          {/* Right column: Main chat and file upload UI */}
          <div className="lg:col-span-2 glass-card rounded-2xl p-4 flex flex-col min-h-[60vh] relative">
            {/* Toggle for Structured/Unstructured DB and Offline RAG button */}
            <div className="absolute top-3 right-3 z-10 flex gap-2 items-center">
              {/* Toggle buttons to switch between structured (pgvector) and unstructured (milvus) DBs */}
              <div className="inline-flex bg-white/10 rounded-xl p-1 backdrop-blur text-white/80">
                <button
                  className={`px-2 py-1 rounded-lg text-xs transition-colors ${
                    vectorDB === "pgvector" ? "bg-blue-600 text-white" : "hover:bg-white/10"
                  }`}
                  onClick={() => setVectorDB("pgvector")}
                  aria-label="Use structured data"
                  title="Structured"
                >
                  Structured
                </button>
                <button
                  className={`ml-1 px-2 py-1 rounded-lg text-xs transition-colors ${
                    vectorDB === "milvus" ? "bg-blue-600 text-white" : "hover:bg-white/10"
                  }`}
                  onClick={() => setVectorDB("milvus")}
                  aria-label="Use unstructured data"
                  title="Unstructured"
                >
                  Unstructured
                </button>
              </div>
              {/* Button to go to Offline RAG (Ollama) page */}
              <button
                className="px-3 py-1 rounded-lg text-xs bg-green-600 text-white hover:bg-green-700 transition-colors"
                style={{ minWidth: 90 }}
                onClick={() => window.location.href = '/ollama'}
                aria-label="Go to Offline RAG (Ollama)"
                title="Offline RAG (Ollama)"
              >
                Offline RAG
              </button>
            </div>
            {/* Main chat area where answers and sources are shown */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4">
              {/* If no answer yet, show a prompt to the user */}
              {!answer && (
                <div className="text-white/60 text-sm">
                  Ask a question about your uploaded documents or system data.
                </div>
              )}

              {/* If answer is available, show the answer and sources */}
              {answer && (
                <div className="space-y-4">
                  {/* The answer from the assistant */}
                  <div className="bg-white/10 rounded-xl p-4 text-white">
                    <div className="text-xs text-white/60 mb-1">Assistant</div>
                    <div className="whitespace-pre-wrap leading-relaxed">{answer}</div>
                  </div>

                  {/* List of sources used to answer the question */}
                  {sources.length > 0 && (
                    <div className="bg-white/5 rounded-xl p-3">
                      <div className="text-white/70 text-sm font-medium mb-2">Sources</div>
                      <div className="grid md:grid-cols-2 gap-2">
                        {sources.map((src, i) => {
                          // Show content from each source
                          const text = src.page_content || src.content || "No content available";
                          return (
                            <div key={i} className="bg-white/5 rounded-lg p-3 text-sm text-white/80">
                              <div className="font-semibold mb-1">Source {i + 1}</div>
                              <p className="line-clamp-4">{text}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Show selected files before upload, with option to remove */}
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {files.map((file, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs"
                  >
                    {file.name}
                    <button
                      className="hover:text-white/95"
                      onClick={() => removeFile(index)}
                      aria-label="Remove file"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Composer area: file upload, question input, and action buttons */}
            <div className="mt-4 flex items-end gap-3">
              {/* File input for uploading documents */}
              <label className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 text-white/80 hover:bg-white/15 cursor-pointer">
                <Paperclip className="w-5 h-5" />
                <input
                  type="file"
                  accept=".pdf,.docx,.pptx,.xlsx,.xls,.png,.jpg,.jpeg,.doc"
                  multiple
                  hidden
                  onChange={handleFileChange}
                />
              </label>

              {/* Textarea for entering a question */}
              <textarea
                className="flex-1 min-h-[48px] max-h-40 rounded-xl bg-white/10 text-white placeholder-white/50 p-3 focus:outline-none focus:ring-2 focus:ring-blue-600/60"
                placeholder="Ask your question... (Shift+Enter for new line)"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyPress}
                rows={1}
              />

              {/* Button to send the question to the backend */}
              <button
                className="shrink-0 inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                onClick={handleAsk}
                disabled={querying || !question.trim()}
              >
                <Send className="w-4 h-4" />
                Send
              </button>

              {/* Button to upload selected files to the backend */}
              <button
                className="shrink-0 inline-flex items-center gap-2 px-3 h-10 rounded-xl bg-white/10 text-white hover:bg-white/15 transition-colors disabled:opacity-50"
                onClick={handleUpload}
                disabled={uploading || files.length === 0}
                title="Upload selected files"
              >
                <UploadCloud className="w-4 h-4" />
                Upload
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Prescriptive;

