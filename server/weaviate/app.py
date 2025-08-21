import streamlit as st
import tempfile
import os
from dotenv import load_dotenv
from weaviate import create_rag_chain

load_dotenv()

st.set_page_config(page_title="🧠 Multi-File RAG Q&A", layout="wide")
st.title("📄 Ask Questions from Multiple PDFs, Word, or Excel using RAG")

with st.sidebar:
    st.markdown("### 📂 Upload Documents")
    uploaded_files = st.file_uploader("Upload one or more files (PDF, DOCX, XLSX)", type=["pdf", "docx", "xlsx"], accept_multiple_files=True)
    submit_btn = st.button("📚 Process Documents")

if submit_btn:
    if uploaded_files:
        temp_paths = []
        for uploaded_file in uploaded_files:
            file_ext = os.path.splitext(uploaded_file.name)[-1]
            with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp:
                tmp.write(uploaded_file.read())
                temp_paths.append(tmp.name)

        st.success(f"✅ Uploaded {len(uploaded_files)} file(s)")
        st.info("⏳ Processing documents and initializing RAG chain...")

        try:
            rag_chain = create_rag_chain(temp_paths)
            st.session_state["rag_chain"] = rag_chain
            st.session_state["file_loaded"] = True
            st.success("✅ RAG chain ready! Ask your question below.")
        except Exception as e:
            st.error(f"❌ Error while processing documents: {e}")
    else:
        st.warning("⚠️ Please upload at least one file.")

if st.session_state.get("file_loaded"):
    st.markdown("## 🤔 Ask a Question")
    user_query = st.text_input("Enter your question")

    if st.button("🔍 Get Answer") and user_query:
        with st.spinner("🔎 Thinking..."):
            try:
                response = st.session_state["rag_chain"].invoke(user_query)
                st.markdown("### 🧠 Answer")
                st.success(response)
            except Exception as e:
                st.error(f"❌ Failed to get answer: {e}")
