<<<<<<< HEAD
# CodeLens AI: RAG Code Explainer 🔍🤖

Welcome to **CodeLens AI**, an advanced Retrieval-Augmented Generation (RAG) platform designed to help developers, students, and engineers instantly understand any codebase. 

By pasting a simple GitHub URL, CodeLens AI fetches the source code, intelligently parses it into logical chunks, embeds it into a vector database, and allows you to chat with **Google's Gemini 2.0 Flash AI** to get precise, context-aware answers about the code.

---

## 📖 Table of Contents
1. [Project Overview](#-project-overview)
2. [Key Features](#-key-features)
3. [Deep Dive: How It Works (Architecture)](#-deep-dive-how-it-works-architecture)
4. [Getting Started (Local Installation)](#-getting-started-local-installation)
5. [Learning Resources & Tech Stack](#-learning-resources--tech-stack)

---

## 🌟 Project Overview

Understanding a massive, undocumented, or complex codebase is incredibly difficult. CodeLens AI acts as your pair-programming AI assistant. Instead of passing massive files into ChatGPT and exceeding context limits, CodeLens AI utilizes a **Retrieval-Augmented Generation (RAG)** pipeline.

**The Workflow:**
1. **Import:** You provide a GitHub repository URL.
2. **Fetch:** The Django backend uses the GitHub API to recursively pull the repository's file tree and code contents.
3. **Index (Chunking):** Code is parsed using intelligent boundaries (Regex & Python AST). Functions, classes, and large blocks are broken into manageable "chunks".
4. **Embed:** These chunks are converted into mathematical vectors (embeddings) using the `sentence-transformers` library and stored locally in **ChromaDB**.
5. **Chat (RAG):** When you ask a question (e.g., *"How does the authentication middleware work?"*), the system embeds your question, searches ChromaDB for the most relevant code chunks, and feeds that exact context to the **Gemini AI** to formulate an accurate answer.

---

## ✨ Key Features

*   **1-Click GitHub Import:** Seamlessly fetch entire public repositories directly into the app.
*   **IDE-Like Interface:** A beautiful, responsive workspace with a dynamic file tree explorer and a syntax-highlighted code viewer.
*   **Advanced RAG Pipeline:** Context-aware code explanations that bypass traditional LLM token limits by retrieving only relevant code snippets.
*   **Premium Glassmorphism UI:** Built from scratch using modern Vanilla CSS techniques, featuring dynamic gradients, dark mode, and an ambient animated mesh background.
*   **Full Containerization:** A robust, production-ready `docker-compose` setup housing a Django backend, a React frontend, and a PostgreSQL database.

---

## 🏗️ Deep Dive: How It Works (Architecture)

### 1. The Frontend (React + Vite)
The frontend is a Single Page Application (SPA) built for extreme speed and visual fidelity. 
*   **Vite** handles the lightning-fast Hot Module Replacement (HMR).
*   **React Context & Hooks** manage complex state across the 3-panel workspace (File Tree, Code Viewer, Chat).
*   **react-syntax-highlighter** and **react-markdown** render the code and AI outputs beautifully.

### 2. The Backend (Django + DRF)
The backend acts as the orchestrator.
*   **Django REST Framework** exposes stateless APIs for the frontend.
*   **PostgreSQL** stores metadata about the imported repositories and files.
*   **Docker Volumes** ensure that database records and ChromaDB embeddings persist across container restarts.

### 3. The RAG Engine (Python + ChromaDB + Gemini)
This is the "Brain" of the application.
*   **Parser (`code_parser.py`)**: Detects what language a file is written in. For Python, it uses the built-in `ast` module to logically separate classes and functions. For other languages (JS, Go, Rust), it uses advanced Regular Expressions to find function boundaries.
*   **Embedding Model**: Uses the lightweight but powerful `all-MiniLM-L6-v2` Sentence Transformer to map code semantics into high-dimensional space.
*   **Vector Database**: `ChromaDB` stores these vectors locally and performs lightning-fast cosine similarity searches.
*   **LLM Generator**: Passes the retrieved context to the `google-generativeai` SDK (Gemini 2.0 Flash) to generate the final human-readable answer.

---

## 🚀 Getting Started (Local Installation)

Because the entire application is containerized with Docker, setup is incredibly simple.

### Prerequisites
*   [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.
*   A Gemini API Key from Google AI Studio.

### Steps
1. **Configure Environment Variables:**
   Create or edit the `.env` file in the root directory and ensure your Gemini API key is present:
   ```env
   GEMINI_API_KEY="your-api-key-here"
   SECRET_KEY="your-django-secret-key"
   POSTGRES_DB=rag_db
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=postgres
   POSTGRES_HOST=db
   ```

2. **Build and Run the Containers:**
   Open your terminal in the project directory and run:
   ```bash
   docker-compose build --no-cache
   docker-compose up
   ```

3. **Access the App:**
   Open your browser and navigate to `http://localhost:5173`. 

*(Note: The first time you index a repository, it may take a moment as the system downloads the Sentence Transformer embedding model locally).*

---

## 📚 Learning Resources & Tech Stack

Want to learn how to build a system like this from scratch? Here are curated resources for every technology used in CodeLens AI.

### 1. Retrieval-Augmented Generation (RAG) & Vector DBs
RAG is the cornerstone of modern AI applications that need external knowledge.
*   **Concept:** [What is RAG? (IBM Explanation)](https://research.ibm.com/blog/retrieval-augmented-generation-RAG)
*   **Vector Database:** [ChromaDB Official Documentation](https://docs.trychroma.com/)
*   **Embeddings:** [Sentence-Transformers (Hugging Face)](https://www.sbert.net/)
*   **Course:** [LangChain for LLM Application Development (DeepLearning.AI)](https://www.deeplearning.ai/short-courses/langchain-for-llm-application-development/)

### 2. Large Language Models (LLMs)
The project utilizes Google's Generative AI.
*   **Docs:** [Google Gemini API Documentation](https://ai.google.dev/docs)
*   **Prompt Engineering:** [Learn Prompting - An Open Source Course](https://learnprompting.org/)

### 3. Frontend: React.js & Vite
The UI is heavily component-driven and built for speed.
*   **React:** [React Official Docs (React.dev)](https://react.dev/learn)
*   **Vite:** [Vite Official Guide](https://vitejs.dev/guide/)
*   **State Management:** [React Hooks Deep Dive (Fireship)](https://www.youtube.com/watch?v=TNhaISOUy6Q)

### 4. Advanced UI Design (Vanilla CSS & Glassmorphism)
Instead of relying on heavy CSS frameworks, the project uses highly optimized custom CSS properties.
*   **Glassmorphism Generator & Concepts:** [Glassmorphism.com](https://glassmorphism.com/)
*   **CSS Variables:** [MDN Web Docs: Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
*   **Modern CSS Course:** [CSS for JavaScript Developers by Josh W. Comeau](https://css-for-js.dev/)

### 5. Backend: Django & Django REST Framework (DRF)
Python's most robust web framework handles the APIs and data integrity.
*   **Django:** [Django Official Tutorial](https://docs.djangoproject.com/en/stable/intro/tutorial01/)
*   **DRF:** [Django REST Framework Quickstart](https://www.django-rest-framework.org/tutorial/quickstart/)
*   **Architecture:** [Django for APIs by William S. Vincent](https://djangoforapis.com/)

### 6. Containerization: Docker & Docker Compose
Docker ensures the app runs perfectly on *any* machine without "it works on my machine" issues.
*   **Basics:** [Docker Curriculum](https://docker-curriculum.com/)
*   **Docker Compose:** [Official Compose Getting Started](https://docs.docker.com/compose/gettingstarted/)
*   **Video Tutorial:** [Docker Tutorial for Beginners (TechWorld with Nana)](https://www.youtube.com/watch?v=3c-iBn73dDE)

### 7. Code Parsing (AST)
Understanding Abstract Syntax Trees is crucial for static code analysis.
*   **Python AST Module:** [Green Tree Snakes - the missing Python AST docs](https://greentreesnakes.readthedocs.io/en/latest/)
*   **General Parsing:** [Crafting Interpreters (Book)](https://craftinginterpreters.com/)

---
*Built with ❤️*
=======

>>>>>>> f6ca7fcbc250520ec2e4a39fa3aaaef8048aca8d
