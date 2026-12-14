# College FAQ Assistant — RAG-Powered AI Chatbot

> Knowledge-base document for Gufran AI. This entry is based on the project description and README content supplied by the project owner. Treat it as the source of truth unless a newer repository README or implementation audit is provided.

## 1. Project identity

- **Project:** College FAQ Assistant
- **Category:** Retrieval-Augmented Generation (RAG), institutional knowledge assistant, full-stack AI application
- **Purpose:** Allow students to ask questions about college information using uploaded institutional documents such as handbooks, academic regulations, fee structures, examination guidelines, and academic calendars.
- **Author:** Gufran Ahmed
- **Academic context:** Computer Science and Engineering student
- **Primary backend:** Spring Boot / Java
- **Frontend:** React
- **Relational database:** PostgreSQL
- **Vector database:** ChromaDB
- **LLM runtime:** Ollama
- **Chat model:** Gemma 3 (`gemma3:4b`)
- **Embedding model:** `nomic-embed-text`
- **Containerization:** Docker

## 2. Problem statement and solution

The project addresses the difficulty students face when finding accurate information across multiple college documents. Instead of manually searching PDFs and DOCX files, students can ask questions in natural language.

The application uses RAG: it retrieves relevant passages from uploaded institutional documents and supplies those passages as context to an LLM. The model then generates a response grounded in the retrieved content.

The intended benefits described in the README are:
- Context-aware answers based on institutional documents.
- Semantic retrieval across multiple documents.
- Reduced hallucination risk through document grounding.
- Easier access to college information through conversational interaction.

Do not claim that RAG eliminates hallucinations; describe it as a method intended to reduce unsupported answers by grounding generation in retrieved material.

## 3. Main features

### Document management
- Upload PDF documents.
- Upload DOCX documents.
- Automatically process uploaded documents.
- Track document processing status.
- Generate text chunks and index them.
- Store document metadata.

### AI-powered question answering
- Natural-language question answering.
- Context-aware responses.
- Retrieval-Augmented Generation.
- Embedding-based semantic search.
- Retrieval across multiple documents.
- Ground answers in retrieved institutional content.

### Chat system
- Session-based conversations.
- Message-history tracking.
- Source-document tracking.
- Answer feedback collection.
- Persistent chat storage.

### Application architecture
- React frontend.
- Spring Boot REST API backend.
- PostgreSQL for relational application data.
- ChromaDB for vector storage and semantic retrieval.
- Ollama for local model inference and embedding generation.
- Dockerized supporting services.

## 4. RAG architecture

The application follows this high-level question-answering sequence:

1. Student submits a question through the React frontend.
2. Frontend sends the question to the Spring Boot backend through a REST API.
3. The question is converted into an embedding using `nomic-embed-text`.
4. ChromaDB performs semantic similarity search.
5. Relevant document chunks are retrieved.
6. Retrieved context is added to the LLM prompt.
7. Gemma 3 generates a response using the retrieved context.
8. Backend returns the answer and source-document information to the frontend.

Conceptually:

```text
Student question
      |
      v
Query embedding (nomic-embed-text)
      |
      v
ChromaDB similarity search
      |
      v
Relevant document chunks
      |
      v
Context-augmented prompt
      |
      v
Gemma 3 via Ollama
      |
      v
Grounded answer + source documents
```

## 5. Document ingestion pipeline

When an administrator uploads a document, the documented pipeline is:

```text
PDF / DOCX upload
       |
       v
Text extraction
       |
       v
Chunk generation
       |
       v
Embedding generation
       |
       v
Vector storage in ChromaDB
```

### Text extraction
- Apache PDFBox is used for PDF extraction.
- Apache POI is used for DOCX extraction.

### Chunking
Large documents are divided into smaller text chunks. The README gives examples such as attendance policy, examination rules, and fee structure.

Chunking is used to improve retrieval relevance and keep the context supplied to the LLM manageable.

The README does not specify chunk size, overlap, tokenization strategy, or a semantic chunking algorithm. Do not invent these implementation parameters.

### Embedding generation
- Model: `nomic-embed-text`
- Each chunk is converted into a vector representation.
- Generated vectors are stored in ChromaDB for semantic similarity search.

### Vector storage
ChromaDB stores the embeddings used for retrieval. The README does not specify collection names, vector dimensions, distance metric, metadata filter schema, or persistence configuration.

## 6. Technology stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React | Student and document-management user interface |
| Backend | Spring Boot | REST APIs and application/business logic |
| Relational database | PostgreSQL | Documents, chunks metadata, sessions, messages, feedback |
| Vector database | ChromaDB | Embedding storage and semantic similarity search |
| LLM runtime | Ollama | Local model serving |
| Chat model | Gemma 3 (`gemma3:4b`) | Response generation |
| Embedding model | `nomic-embed-text` | Document and query embeddings |
| PDF processing | Apache PDFBox | PDF text extraction |
| DOCX processing | Apache POI | DOCX text extraction |
| ORM | Hibernate / JPA | Java persistence |
| Build tool | Maven | Backend build and dependency management |
| Containerization | Docker | Running ChromaDB and supporting services |
| API style | REST | Frontend/backend communication |

## 7. Application architecture and project structure

The README describes the following repository layout:

```text
college-faq-assistant/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── src/main/java/com/example/demo/
│   ├── controller/
│   ├── service/
│   ├── repository/
│   ├── model/
│   ├── dto/
│   ├── config/
│   └── exception/
├── src/main/resources/
│   └── application.properties
├── pom.xml
└── README.md
```

### Backend responsibility areas
- `controller/`: REST endpoint controllers.
- `service/`: business logic, document processing and RAG orchestration.
- `repository/`: persistence access.
- `model/`: domain/entity models.
- `dto/`: request and response objects.
- `config/`: application configuration.
- `exception/`: exception handling.

The README does not provide exact class names or the internal implementation of each package. Do not invent them.

## 8. Relational data model

The README identifies these main entities:

### Document
Stores uploaded-document metadata:
- `id`
- `fileName`
- `fileType`
- `status`
- `uploadedAt`
- `uploadedBy`
- `totalChunks`

### DocumentChunk
Stores extracted and chunked document content:
- `id`
- `chunkText`
- `chunkIndex`
- `chromaId`
- `documentId`

### ChatSession
Stores conversation-session information:
- `id`
- `sessionId`
- `createdAt`

### Message
Stores conversation messages:
- `id`
- `sessionId`
- `role`
- `content`
- `createdAt`

### FeedbackLog
Stores answer feedback:
- `id`
- `messageId`
- `rating`

### Relationships
- One Document is associated with multiple DocumentChunk records.
- One ChatSession is associated with multiple Message records.
- One Message can be associated with FeedbackLog records.

## 9. API endpoints

The README documents these endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/admin/documents` | Upload a PDF or DOCX document |
| `GET` | `/api/admin/documents` | List uploaded documents |
| `POST` | `/api/chat` | Ask a question and receive an answer with sources |
| `GET` | `/api/chat/history/{sessionId}` | Retrieve chat history for a session |
| `POST` | `/api/chat/feedback` | Submit feedback for an answer |

### Example chat request

```json
{
  "sessionId": "abc123",
  "question": "What is the attendance requirement?"
}
```

### Example chat response

```json
{
  "answer": "Students must maintain 75% attendance.",
  "sources": [
    "College Handbook.pdf"
  ]
}
```

The attendance percentage above is an illustrative example from the supplied README, not a claim about the owner's actual institution's current policy. Actual answers should depend on uploaded source documents.

## 10. Local development setup

### Prerequisites
- Java/JDK compatible with the Spring Boot project (exact version is not specified in the README).
- Maven.
- Node.js and npm.
- PostgreSQL.
- Docker.
- Ollama.

### Clone the repository

```bash
git clone https://github.com/your-username/college-faq-assistant.git
cd college-faq-assistant
```

The repository URL shown is a placeholder. Do not present it as the verified public repository URL.

### PostgreSQL
Create the database:

```sql
CREATE DATABASE college_chatbot;
```

Configure the datasource in `application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/college_chatbot
spring.datasource.username=postgres
spring.datasource.password=your_password
```

### ChromaDB
Pull and run ChromaDB:

```bash
docker pull chromadb/chroma
docker run -d --name chromadb -p 8000:8000 chromadb/chroma
```

Verify the container:

```bash
docker ps
```

### Ollama
Install Ollama and pull the documented models:

```bash
ollama pull gemma3:4b
ollama pull nomic-embed-text
ollama list
```

### Spring Boot backend

```bash
mvn clean install
mvn spring-boot:run
```

The README lists the backend URL as `http://localhost:8080`.

### React frontend

```bash
cd frontend
npm install
npm run dev
```

The README lists the frontend URL as `http://localhost:5173`.

## 11. Testing workflow

### Document ingestion
1. Open the admin panel.
2. Upload a PDF or DOCX.
3. Wait for processing.
4. Verify that document status becomes `COMPLETED`.

### Question answering
1. Open the chat interface.
2. Ask a question such as the documented attendance example.
3. Verify that the answer is generated using uploaded documents.
4. Verify that source-document information is returned.

The README does not provide an automated test framework, test coverage, benchmark results, or a formal retrieval evaluation dataset. Do not claim these exist without further evidence.

## 12. Engineering challenges addressed

The README identifies these challenges as addressed or explored:
- PDF and DOCX parsing.
- Document chunking.
- Embedding generation.
- Vector database integration.
- ChromaDB communication.
- Ollama integration.
- Prompt engineering.
- RAG implementation.
- Spring Boot backend architecture.
- Frontend/backend communication.

## 13. Future enhancements — not to be described as implemented

The README lists these as future enhancements:
- Authentication and authorization.
- JWT security.
- Role-based access control.
- Hybrid retrieval combining BM25 and vector search.
- Source citations with page numbers.
- Multi-language support.
- Cloud deployment.
- Conversation memory.
- Analytics dashboard.
- Fine-tuned institutional models.

Gufran AI must clearly label these as planned/future work unless a newer implementation source confirms completion.

## 14. Learning outcomes

The project provided practical work/exposure in:
- Retrieval-Augmented Generation.
- Vector databases and embeddings.
- Semantic search.
- Spring Boot architecture and REST APIs.
- JPA/Hibernate and PostgreSQL.
- Docker.
- ChromaDB and Ollama.
- Large Language Models and prompt engineering.
- Software design principles.
- Full-stack development.

## 15. Portfolio description

Suggested concise description, grounded in the supplied README:

"Built a RAG-powered College FAQ Assistant that enables students to query institutional documents through natural language. The system processes PDF and DOCX files, extracts and chunks their content, generates embeddings with Nomic Embed Text, stores vectors in ChromaDB, and uses Gemma 3 through Ollama to generate context-grounded answers. The application combines a React frontend, Spring Boot REST backend, and PostgreSQL persistence for document metadata and chat history."

## 16. Owner details and interests

The supplied README identifies the author as Gufran Ahmed, a Computer Science and Engineering student interested in:
- Java backend development.
- Machine learning.
- Artificial intelligence.
- Data science.
- System design.

Do not infer team size, dates, employment context, grades, awards, or project deployment status.

## 17. Unknowns requiring confirmation

The supplied README does not establish:
- Public repository URL or live demo URL.
- Exact Java and Spring Boot versions.
- Whether the project is deployed or used by a college.
- Whether document processing is synchronous or asynchronous.
- Chunk size, overlap, and chunking algorithm.
- ChromaDB collection configuration, distance metric, and metadata filters.
- Embedding vector dimensions.
- Exact prompt templates and retrieval top-k.
- Whether retrieved chunks include page-level source metadata.
- Authentication/authorization implementation.
- RAG evaluation metrics, retrieval precision/recall, latency, or answer-quality benchmarks.
- Automated test coverage.
- Whether the future enhancements have since been implemented.

## 18. Guidance for Gufran AI

When answering questions about this project:
1. Describe it as a document-grounded RAG chatbot for college information.
2. Explain the distinction between PostgreSQL (relational application data) and ChromaDB (vector embeddings for semantic retrieval).
3. Explain that Nomic Embed Text creates embeddings and Gemma 3 generates the natural-language response through Ollama.
4. Explain the ingestion pipeline separately from the question-answering pipeline.
5. Mention PDFBox and Apache POI for PDF and DOCX extraction.
6. Do not say the project uses BM25 or hybrid search; those are listed as future enhancements.
7. Do not claim page-number citations, authentication, RBAC, cloud deployment, analytics, or conversation memory as implemented based on this README.
8. Do not claim hallucinations are eliminated; say retrieval grounding is intended to reduce unsupported answers.
9. If asked about deployment, performance, accuracy, or production usage, state that the supplied documentation does not provide verified evidence.
10. If a student asks about a specific college policy, explain that the chatbot's answer should be grounded in the currently uploaded institutional documents, not assume the illustrative 75% attendance example is universally correct.
