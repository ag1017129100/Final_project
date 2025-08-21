
// Converted to JSX: Just change the file extension to .jsx and ensure JSX syntax is used.
import React, { useState } from "react";

const OllamaRAG = () => {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const supportedTypes = [
      "application/pdf",
      "text/plain",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    const filtered = selectedFiles.filter((file) =>
      supportedTypes.includes(file.type)
    );

    setFiles(filtered);
    setMessage("");
  };

  const removeFile = (filename) => {
    setFiles(files.filter((f) => f.name !== filename));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setMessage("⏳ Uploading and embedding files...");

    try {
      const formData = new FormData();
      // files.forEach((file) => formData.append("files", file));
       for (let file of files) {
  formData.append("files", file); // 'files' matches FastAPI param
}
      const res = await fetch("http://localhost:8001/ollama/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log(data);
      alert(data.message);

      if (res.ok) {
        setMessage(
          data.message +
            (data.skipped?.length ? ` Skipped: ${data.skipped.join(", ")}` : "")
        );
        setFiles([]);
      } else {
        setMessage("❌ Error: " + (data.error || "Upload failed"));
      }
    } catch (err) {
      setMessage("❌ Network or server error during upload.");
    }

    setUploading(false);
  };

  const askQuestion = async () => {
    if (!question.trim()) {
      setMessage("⚠️ Please enter a question.");
      return;
    }

    setAnswer("");
    setMessage("🔍 Sending your question...");
    setLoadingAnswer(true);

    try {
      const res = await fetch("http://localhost:8001/ollama/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question,history: [] }),
      });

      const data = await res.json();

      if (res.ok) {
        setAnswer(data.response || "⚠️ No answer returned.");
        setMessage("✅ Answer generated.");
      } else {
        setAnswer("");
        setMessage("❌ Error: " + (data.error || "Query failed"));
      }
    } catch (err) {
      setMessage("❌ Network or server error during question answering.");
      setAnswer("");
    }

    setLoadingAnswer(false);
  };

  return (
    <div style={styles.container}>
      <h1>📁 Offline RAG: Upload Files & Ask Questions</h1>

      <input
        type="file"
        multiple
        onChange={handleFileChange}
        accept=".pdf,.txt,.docx,.xlsx"
      />

      {files.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <ul>
            {files.map((f) => (
              <li key={f.name}>
                {f.name}{" "}
                <button
                  onClick={() => removeFile(f.name)}
                  disabled={uploading}
                  style={styles.removeBtn}
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>
          <button
            onClick={handleUpload}
            disabled={uploading}
            style={styles.button}
          >
            {uploading
              ? "Uploading..."
              : `📤 Upload & Embed (${files.length} files)`}
          </button>
        </div>
      )}

      {message && <p style={styles.message}>{message}</p>}

      <hr style={{ margin: "20px 0" }} />

      <textarea
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        rows={3}
        placeholder="Enter your question..."
        style={styles.textarea}
        disabled={loadingAnswer}
      />
      <button
        onClick={askQuestion}
        disabled={loadingAnswer}
        style={styles.button}
      >
        {loadingAnswer ? "⏳ Thinking..." : "🤖 Ask"}
      </button>

      {answer && (
        <div style={styles.answerBox}>
          <strong>Answer:</strong>
          <br />
          {answer}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: 20,
    maxWidth: 700,
    margin: "0 auto",
    background: "#f4f4f4",
    fontFamily: "Arial",
    borderRadius: 8,
    boxShadow: "0 0 8px rgba(0,0,0,0.1)",
  },
  textarea: {
    width: "100%",
    padding: 10,
    fontSize: "1rem",
    marginTop: 10,
    borderRadius: 4,
    border: "1px solid #ccc",
  },
  button: {
    marginTop: 10,
    padding: 10,
    width: "100%",
    cursor: "pointer",
    border: "none",
    backgroundColor: "#007bff",
    color: "#fff",
    fontSize: "1rem",
    borderRadius: 4,
  },
  message: {
    marginTop: 10,
    fontWeight: "bold",
  },
  answerBox: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#e6f7e6",
    whiteSpace: "pre-wrap",
    borderRadius: 4,
  },
  removeBtn: {
    background: "none",
    border: "none",
    color: "#d00",
    fontWeight: "bold",
    cursor: "pointer",
  },
};

export default OllamaRAG;



















// import React, { useState } from "react";

// const Ollama = () => {
//   const [question, setQuestion] = useState("");
//   const [answer, setAnswer] = useState("");
//   const [loading, setLoading] = useState(false);

//   const askQuestion = async () => {
//     if (!question.trim()) return;

//     setLoading(true);
//     setAnswer("⏳ Generating answer...");

//     try {
//       const response = await fetch("http://localhost:8000/ask", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ question }),
//       });

//       const data = await response.json();
//       setAnswer(data.answer || data.error || "⚠️ No answer returned.");
//     } catch (err) {
//       setAnswer("❌ Error connecting to backend.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={styles.container}>
//       <h1 style={styles.heading}>🔍 Ask Your Offline RAG</h1>
//       <textarea
//         value={question}
//         onChange={(e) => setQuestion(e.target.value)}
//         rows={3}
//         placeholder="Enter your question here..."
//         style={styles.textarea}
//       />
//       <button onClick={askQuestion} style={styles.button} disabled={loading}>
//         {loading ? "Loading..." : "Ask"}
//       </button>
//       <div style={styles.answerBox}>
//         <strong>Answer:</strong><br />
//         {answer}
//       </div>
//     </div>
//   );
// };

// const styles = {
//   container: {
//     fontFamily: "Arial, sans-serif",
//     padding: 20,
//     background: "#f4f4f4",
//     minHeight: "100vh",
//   },
//   heading: {
//     color: "#333",
//   },
//   textarea: {
//     width: "100%",
//     padding: 10,
//     fontSize: "1rem",
//     marginTop: 10,
//   },
//   button: {
//     width: "100%",
//     padding: 10,
//     fontSize: "1rem",
//     marginTop: 10,
//     cursor: "pointer",
//   },
//   answerBox: {
//     background: "#e6f7e6",
//     color:"black",
//     padding: 10,
//     marginTop: 20,
//     borderRadius: 5,
//     whiteSpace: "pre-wrap",
//   },
// };

// export default Ollama;
// import React, { useState } from "react";
// import ChatModel from "./ChatModel";
// const OllamaRAG = () => {
//   const [files, setFiles] = useState([]);
//   const [message, setMessage] = useState("");
//   const [question, setQuestion] = useState("");
//   const [answer, setAnswer] = useState("");
//   const [uploading, setUploading] = useState(false);
//   const [loadingAnswer, setLoadingAnswer] = useState(false);

//   const handleFileChange = (e) => {
//     setFiles(Array.from(e.target.files));
//     setMessage("");
//   };

//   const removeFile = (filename) => {
//     setFiles(files.filter((f) => f.name !== filename));
//   };

//   const handleUpload = async () => {
//     if (files.length === 0) return;

//     setUploading(true);
//     setMessage("⏳ Uploading and embedding files...");

//     try {
//       const formData = new FormData();
//       files.forEach((file) => formData.append("files", file));

//       const res = await fetch("http://localhost:8001/upload", {
//         method: "POST",
//         body: formData,
//       });

//       const data = await res.json();

//       if (res.ok) {
//         setMessage(data.message + (data.skipped?.length ? ` Skipped: ${data.skipped.join(", ")}` : ""));
//         setFiles([]);
//       } else {
//         setMessage("❌ Error: " + (data.error || "Upload failed"));
//       }
//     } catch (err) {
//       setMessage("❌ Network or server error during upload.");
//     }

//     setUploading(false);
//   };

//   const askQuestion = async () => {
//     if (!question.trim()) {
//       setMessage("⚠️ Please enter a question.");
//       return;
//     }

//     setAnswer("");
//     setMessage("🔍 Sending your question...");
//     setLoadingAnswer(true);

//     try {
//       const res = await fetch("http://localhost:8001/ask", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ query: question }),
//       });

//       const data = await res.json();

//       if (res.ok) {
//         setAnswer(data.answer || "⚠️ No answer returned.");
//         setMessage("✅ Answer generated.");
//       } else {
//         setAnswer("");
//         setMessage("❌ Error: " + (data.error || "Query failed"));
//       }
//     } catch (err) {
//       setMessage("❌ Network or server error during question answering.");
//       setAnswer("");
//     } 

//     setLoadingAnswer(false);
//   };

//   return (
//     <div style={styles.container}>
//        <ChatModel />
//       <h1>📂 Upload Files & Ask Questions (Offline RAG)</h1>

//       <input type="file" multiple onChange={handleFileChange} />

//       {files.length > 0 && (
//         <div style={{ marginTop: 10 }}>
//           <ul>
//             {files.map((f) => (
//               <li key={f.name}>
//                 {f.name}{" "}
//                 <button onClick={() => removeFile(f.name)} disabled={uploading}>
//                   ❌
//                 </button>
//               </li>
//             ))}
//           </ul>
//           <button onClick={handleUpload} disabled={uploading} style={styles.button}>
//             {uploading ? "Uploading..." : `📤 Upload & Embed (${files.length} files)`}
//           </button>
//         </div>
//       )}

//       {message && <p style={styles.message}>{message}</p>}

//       <hr style={{ margin: "20px 0" }} />

//       <textarea
//         value={question}
//         onChange={(e) => setQuestion(e.target.value)}
//         rows={3}
//         placeholder="Enter your question..."
//         style={styles.textarea}
//         disabled={loadingAnswer}
//       />
//       <button onClick={askQuestion} disabled={loadingAnswer} style={styles.button}>
//         {loadingAnswer ? "⏳ Thinking..." : "Ask"}
//       </button>

//       {answer && (
//         <div style={styles.answerBox}>
//           <strong>Answer:</strong>
//           <br />
//           {answer}
//         </div>
//       )}
//     </div>
//   );
// };

// const styles = {
//   container: {
//     padding: 0,
//     maxWidth: 1000,
//     margin: "0 auto",
//     background: "#f9f9f9",
//     fontFamily: "Arial",
//     borderRadius: 8,
//     boxShadow: "0 0 10px rgba(0,0,0,0.1)",
//   },
//   textarea: {
//     width: "100%",
//     padding: 10,
//     fontSize: "1rem",
//     marginTop: 10,
//     borderRadius: 4,
//     border: "1px solid #ccc",
//   },
//   button: {
//     marginTop: 10,
//     padding: 10,
//     width: "100%",
//     cursor: "pointer",
//     border: "none",
//     backgroundColor: "#007bff",
//     color: "#fff",
//     fontSize: "1rem",
//     borderRadius: 4,
//   },
//   message: {
//     marginTop: 10,
//     fontWeight: "bold",
//   },
//   answerBox: {
//     marginTop: 20,
//     padding: 10,
//     backgroundColor: "#e6f7e6",
//     whiteSpace: "pre-wrap",
//     borderRadius: 4,
//   },
// };

// export default OllamaRAG;
