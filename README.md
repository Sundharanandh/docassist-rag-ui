# 💬 DocAssist AI — Angular Frontend

Watch the complete implementation of Retrieval-Augmented Generation (RAG) using Spring AI, Google Gemini, PostgreSQL pgvector and Angular.

https://github.com/user-attachments/assets/2ddfa065-67c4-4d2a-894e-c44f4150fa72


A document-based AI chat application built using Angular 21, integrated with a Spring Boot and Spring AI backend.

DocAssist AI allows users to upload PDF documents, ask questions, receive AI-generated answers and continue previous conversations through a single document workspace.

![Angular](https://img.shields.io/badge/Angular-21-DD0031)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6)
![Spring AI](https://img.shields.io/badge/Spring%20AI-green)
![JWT](https://img.shields.io/badge/Authentication-JWT-orange)
![Gemini](https://img.shields.io/badge/Google-Gemini-blue)

## 🔗 Related Repository

- [Backend — Spring Boot and Spring AI](https://github.com/Sundharanandh/docassist-rag-backend)

---

## 📌 About the Project

Imagine uploading a technical document containing hundreds of pages and asking questions directly about its content.

Instead of manually searching through the entire document, users can ask:

- Summarize this document in five points.
- What are the main topics covered?
- Explain the authentication flow mentioned in this PDF.
- List all Spring Boot interview questions.
- Explain the previous answer with an example.

The Angular application communicates with a Retrieval-Augmented Generation (RAG) backend to deliver context-aware answers from uploaded documents.

---

## 🚀 Features

### 🔐 Authentication

- Username and password login
- JWT-based authentication
- Authenticated user identification
- Protected dashboard
- Logout functionality
- Authentication error handling

### 📄 Document Management

- PDF upload
- Personal document library
- Document search and filtering
- Document selection
- Document deletion
- Document refresh
- Chunk count display
- Duplicate upload feedback

### 💬 AI Chat

- Document-specific question answering
- Real-time streaming responses
- Non-streaming responses
- Follow-up questions
- Conversation history
- New chat functionality
- Stop response generation
- Suggested questions
- Loading indicators
- API error feedback

### 🕒 Conversation Management

- Separate conversations for different documents
- Restore previous conversations
- Switch between documents
- Persistent backend conversation history
- User-specific conversation isolation
- 60-day session expiry in the current backend setup

---

## 🖥️ Application Screens

### Login Page

Users authenticate using their username and password.

The backend validates their credentials and returns a JWT access token.

### Dashboard

The dashboard provides a centralized workspace containing:

- Document sidebar
- PDF upload option
- Document search
- Chat history
- Question input
- Streaming controls
- New chat option
- Logout option

### Document Chat

Users select an uploaded document and ask natural language questions.

The backend retrieves relevant document content and generates an answer using Gemini.

---

## 🏗️ Application Architecture

```mermaid
flowchart TD
    A[User] --> B[Angular Login Page]
    B --> C[Authentication API]
    C --> D[JWT Access Token]
    D --> E[Angular Dashboard]

    E --> F[Document Management]
    E --> G[Chat Interface]
    E --> H[Conversation History]

    F --> I[Spring Boot REST APIs]
    G --> I
    H --> I

    I --> J[Spring Security]
    J --> K[Spring AI RAG Pipeline]

    K --> L[(PostgreSQL + pgvector)]
    K --> M[Google Gemini]

    M --> N[AI Generated Response]
    N --> G
```

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Angular 21 | Frontend framework |
| TypeScript | Application logic |
| HTML5 | UI structure |
| CSS | Styling and layout |
| Angular Signals | Reactive UI state management |
| Angular Forms | User input handling |
| Angular Router | Navigation |
| HTTP Client | REST API communication |
| JWT | Authentication |
| Streaming API | Incremental AI responses |

---

## 🔄 Application Workflow

### 1. User Authentication

```mermaid
sequenceDiagram
    participant U as User
    participant A as Angular
    participant B as Spring Boot

    U->>A: Enter username and password
    A->>B: POST /api/auth/login
    B->>B: Validate credentials
    B-->>A: JWT access token
    A->>B: GET /api/auth/me
    B-->>A: Authenticated user details
    A-->>U: Display dashboard
```

### 2. Document Upload

```mermaid
flowchart TD
    A[Select PDF] --> B[Upload File]
    B --> C[Spring Boot Backend]
    C --> D[Extract Document Text]
    D --> E[Generate Embeddings]
    E --> F[(Vector Database)]
    F --> G[Refresh Document Library]
    G --> H[Ready for Chat]
```

### 3. Ask a Question

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Angular UI
    participant API as Spring Boot
    participant DB as pgvector
    participant AI as Gemini

    U->>UI: Ask a question
    UI->>API: Question and document details
    API->>DB: Retrieve relevant chunks
    DB-->>API: Matching document content
    API->>AI: Question with retrieved context
    AI-->>API: Generated answer
    API-->>UI: Response or stream
    UI-->>U: Display answer
```

---

## 💬 Conversation History

Each document maintains an active conversation for the authenticated user.

For example:

| User | Document | Conversation |
|---|---|---|
| user-101 | Java.pdf | Conversation A |
| user-101 | Spring.pdf | Conversation B |
| user-102 | Java.pdf | Conversation C |

When a user switches documents, the application retrieves the corresponding conversation from the backend.

This makes it possible to return to an earlier document and continue the discussion.

Selecting **New Chat** creates a fresh conversation for that document.

---

## ⚡ Streaming Responses

The application supports two response modes.

### Normal Response

The UI waits until the complete AI-generated answer is available.

```text
Question → Processing → Complete answer
```

### Streaming Response

The UI displays the answer incrementally as the backend generates it.

```text
Spring
Spring Boot
Spring Boot simplifies
Spring Boot simplifies application development...
```

Users can enable or disable streaming using the **Stream answers** option.

A **Stop** button allows users to cancel an active response in the UI.

---

## ⚙️ Getting Started

### Prerequisites

- Node.js compatible with Angular 21
- npm
- Angular CLI
- Visual Studio Code or another IDE
- Running DocAssist AI backend

Recommended Node.js version:

```text
Node.js 22.12.0+ within the 22.x release line
or Node.js 24.x
```

### 1. Clone the repository

```bash
git clone https://github.com/Sundharanandh/docassist-rag-ui.git

cd docassist-rag-ui
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Start the backend

Follow the setup instructions in the backend repository.

[DocAssist AI Backend](https://github.com/Sundharanandh/docassist-rag-backend)

The backend should be running at:

```text
http://localhost:8080
```

### 4. Start the Angular application

```bash
npm start
```

Open the application:

```text
http://localhost:4200
```

---

## 🌐 Proxy Configuration

The frontend uses Angular's development proxy to communicate with the Spring Boot backend.

### proxy.conf.json

```json
{
  "/api/**": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```

### package.json

```json
{
  "scripts": {
    "start": "ng serve --proxy-config proxy.conf.json"
  }
}
```

The proxy forwards requests from Angular to Spring Boot.

```text
Frontend request
http://localhost:4200/api/auth/login

Forwarded to
http://localhost:8080/api/auth/login
```

Use the following command to start the application with the configured proxy:

```bash
npm start
```

Alternatively:

```bash
npx ng serve --proxy-config proxy.conf.json
```

Running plain `ng serve` may cause API requests to return 404 when the proxy configuration is not loaded.

---

## 📡 Backend API Integration

| Method | Endpoint | Functionality |
|---|---|---|
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current user |
| POST | `/api/documents/upload` | Upload PDF |
| GET | `/api/documents` | Load documents |
| DELETE | `/api/documents/{id}` | Delete document |
| POST | `/api/modular-rag/ask` | Generate answer |
| POST | `/api/modular-rag/stream` | Stream answer |
| POST | `/api/conversations/{documentId}/open` | Restore conversation |
| POST | `/api/conversations/{documentId}/new` | Start new chat |

---

## 📦 Sample Request and Response

### Login Request

```json
{
  "username": "user-101",
  "password": "<your-password>"
}
```

### Login Response

```json
{
  "accessToken": "<jwt-access-token>",
  "tokenType": "Bearer",
  "expiresIn": 900
}
```

### Chat Request

```json
{
  "question": "Summarize this document in five points.",
  "fileName": "Spring_Boot_Guide.pdf",
  "conversationId": "<conversation-id>"
}
```

### Chat Response

```json
{
  "question": "Summarize this document in five points.",
  "answer": "The document covers Spring Boot fundamentals, dependency injection and REST APIs...",
  "conversationId": "<conversation-id>"
}
```

---

## 🧩 Angular Concepts Used

### Angular Signals

Signals manage reactive application state such as:

- Uploaded documents
- Selected document
- Chat messages
- Loading status
- Conversation history
- Error messages

Example:

```typescript
readonly loadingHistory = signal(false);
```

### Angular Control Flow

The application uses Angular's built-in control flow syntax.

```html
@if (loadingHistory()) {
  <div>
    Loading conversation history...
  </div>
}
```

```html
@for (turn of turns(); track $index) {
  <p>{{ turn.q }}</p>
  <p>{{ turn.a }}</p>
}
```

### Two-Way Data Binding

The chat input uses `ngModel` to synchronize the input field with component state.

```html
<input
  [(ngModel)]="draft"
  placeholder="Ask about this PDF..."
/>
```

---

## 🧪 Available Commands

| Command | Description |
|---|---|
| `npm ci` | Install locked dependencies |
| `npm start` | Start development server with proxy |
| `npm run build` | Build the Angular application |
| `npm test` | Run tests |
| `npm run watch` | Build in watch mode |

### Production Build

```bash
npm run build
```

The generated build artifacts are available in the `dist/` directory.

For production deployment, configure a reverse proxy or API routing for `/api` requests.

---

## 🛡️ Security Considerations

- Authentication is handled by the Spring Boot backend.
- Protected API requests require a valid JWT.
- Gemini API keys remain on the backend.
- Database credentials remain on the backend.
- Document ownership is enforced by backend services.
- Frontend code must never contain JWT signing secrets.

---

## 🚧 Troubleshooting

| Issue | Possible Solution |
|---|---|
| Login returns 404 | Start Angular using `npm start` and verify proxy configuration |
| Login returns 401 | Verify credentials and backend authentication configuration |
| API connection failed | Check whether Spring Boot is running |
| Conversation history unavailable | Verify the conversation API and session storage |
| AI returns 429 | Check Gemini API quota |
| AI returns 503 | Check model service availability |
| No relevant answer | Verify document ingestion and retrieval results |
| Streaming interrupted | Check network connectivity and backend logs |

---

## 🔮 Future Enhancements

- Markdown rendering
- Code syntax highlighting
- Dark mode
- PDF preview
- Source citations with page navigation
- Multiple conversation threads per document
- Chat export
- Drag-and-drop document upload
- Voice-based questions
- Cloud deployment

---

## 📚 Key Learnings

Through this project, I explored:

- Angular integration with Generative AI applications
- JWT-based authentication
- REST API integration
- Reactive state management using signals
- Streaming AI responses
- Document management
- Conversation history restoration
- Frontend and backend integration
- Error handling and user experience

---

## 👨‍💻 Author

**Sundhar A**

Java Full Stack Developer | Spring Boot | Angular | Generative AI

- [GitHub](https://github.com/Sundharanandh)

---

⭐ If you find this project useful, consider giving it a star.
