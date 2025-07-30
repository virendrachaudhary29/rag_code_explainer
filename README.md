🔍 RAG Code Explainer
RAG Code Explainer is a web application that leverages Retrieval-Augmented Generation (RAG) using Google Gemini and OpenAI technologies to help users understand large codebases. Users can submit a GitHub repository link, and the system extracts Python files, chunks them, stores their embeddings in ChromaDB, and enables conversational question-answering about the code.

🧠 Tech Stack
Backend: Django (Python)
Frontend: HTML, TailwindCSS, JS (Basic for now, upgradeable)
Vector Database: ChromaDB
LLM: Google Gemini API
Embedding Model: OpenAI (e.g., text-embedding-ada-002)
Authentication: JWT-based authentication
GitHub Integration: Parses public repos to extract Python files
Others: PyGitHub, langchain, sentence-transformers


🚀 Features
🔐 User Authentication: Secure sign-in with JWT
📥 GitHub Repo Input: Enter a public GitHub repo URL for analysis
📂 Python File Extraction: Pulls all .py files from the repo
🧩 Code Chunking: Splits code files into manageable pieces for better understanding
📦 Embedding + ChromaDB: Stores chunked embeddings in a vector database for fast retrieval
💬 Gemini-powered Q&A: Ask questions about the codebase and get smart answers using Google's Gemini API
📊 Frontend UI: Clean and simple interface to interact with the tool


📁 Project Structure
rag_code_explainer/
├── backend/                  # Django project root
│   ├── api/                  # App for API endpoints
│   ├── github_parser/        # Handles GitHub repo parsing
│   ├── embeddings/           # Code chunking and vector storage logic
│   ├── gemini_interface/     # Handles communication with Gemini API
│   └── ...
├── frontend/                 # Basic frontend files (can be extended to React)
│   └── ...
├── chromadb/                 # ChromaDB setup and config
├── manage.py
├── requirements.txt
└── README.md


🛠️ Setup Instructions
1. Clone the Repository
git clone https://github.com/virendrachaudhary29/rag_code_explainer.git
cd rag_code_explainer
2. Create a Virtual Environment

python -m venv env
source env/bin/activate   # or `env\Scripts\activate` on Windows
3. Install Dependencies

pip install -r requirements.txt
4. Set up Environment Variables
Create a .env file and add:


OPENAI_API_KEY=your_openai_key
GEMINI_API_KEY=your_google_gemini_key
CHROMA_DB_DIR=your_vector_db_path
5. Run Migrations and Start Server

python manage.py migrate
python manage.py runserver
6. Access the App
Go to: http://localhost:8000

🧪 How It Works
User Login ➝

Enter GitHub Link ➝

Python Files Extracted ➝

Code Chunked & Embedded ➝

Chunks stored in ChromaDB ➝

Ask Questions using Gemini API

📌 Future Improvements
 Convert frontend to React + Tailwind + Framer Motion

 Add support for other languages (Java, C++)

 Enable user uploads for local codebases

 Add token usage stats & rate limiting

 Deploy on AWS EC2 + S3 + RDS

🧑‍💻 Author
Virendra Chaudhary
B.Tech CSE Student | ML Enthusiast | Full-Stack Developer
📫 virendrachaudhary29@gmail.com
🔗 [LinkedIn](https://www.linkedin.com/in/virendra-chaudhary1/) | [GitHub](https://github.com/virendrachaudhary29)


📄 License
This project is licensed under the MIT License.

⭐️ Show Your Support
If you find this project helpful, please ⭐️ the repo and share it with others!
