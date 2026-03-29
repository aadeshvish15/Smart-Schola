# AI Learning Assistant App

A full-stack AI-powered learning assistant application that helps students study more effectively by generating flashcards, quizzes, summaries, and providing AI chat based on their study materials.

## 🚀 Features

### Core Features
- **Document Management**: Upload PDF and TXT study materials
- **AI-Powered Flashcards**: Automatically generate study flashcards from documents
- **AI Quizzes**: Create multiple-choice quizzes based on document content
- **Smart Summaries**: Get concise summaries of long documents
- **Concept Explanation**: Ask AI to explain specific concepts from your documents
- **AI Chat**: Chat with your documents using an AI assistant
- **Spaced Repetition**: Track flashcard reviews for effective learning
- **Quiz Results**: View detailed quiz results with explanations

### User Features
- User authentication (register, login, profile management)
- Secure JWT-based authentication
- Password update functionality
- Dashboard with learning statistics
- Favorite flashcards for quick review
- Quiz history and performance tracking

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Google Gemini AI** - AI model for content generation
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **pdf-parse** - PDF text extraction

### Frontend
- **React 18** - UI library
- **React Router** - Routing
- **Tailwind CSS v4** - Styling
- **Axios** - HTTP client
- **Vite** - Build tool

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## 🔧 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd ai-learning-app
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install


npm run dev
# Server runs on http://localhost:5000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install



```

### Start Frontend Development Server
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

## 📁 Project Structure

```
ai-learning-app/
├── backend/
│   ├── controllers/       # Request handlers
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware (auth, upload)
│   ├── utils/            # Utility functions (AI, file handling)
│   ├── uploads/          # Uploaded files storage
│   ├── server.js         # Entry point
│   └── .env              # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/   # Reusable UI components
    │   ├── pages/        # Page components
    │   ├── services/     # API service functions
    │   ├── context/      # React context (auth)
    │   ├── App.jsx       # Main app component
    │   └── main.jsx      # Entry point
    ├── index.html
    └── package.json
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/update-password` - Update password

### Documents
- `POST /api/documents` - Upload document
- `GET /api/documents` - Get all documents
- `GET /api/documents/:id` - Get single document
- `DELETE /api/documents/:id` - Delete document

### AI Features
- `POST /api/ai/generate-flashcards` - Generate flashcards
- `POST /api/ai/generate-quiz` - Generate quiz
- `POST /api/ai/generate-summary` - Generate summary
- `POST /api/ai/explain-concept` - Explain concept
- `POST /api/ai/chat` - Chat with document
- `GET /api/ai/chat-history/:documentId` - Get chat history
- `GET /api/ai/chat/:chatId` - Get chat session
- `DELETE /api/ai/chat/:chatId` - Delete chat session

### Flashcards
- `GET /api/flashcards` - Get all flashcards
- `GET /api/flashcards/:id` - Get single flashcard
- `PUT /api/flashcards/:id/review` - Record review
- `PUT /api/flashcards/:id/favorite` - Toggle favorite
- `DELETE /api/flashcards/:id` - Delete flashcard

### Quizzes
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/:id` - Get single quiz
- `POST /api/quizzes/:id/submit` - Submit quiz answers
- `GET /api/quizzes/results` - Get quiz results
- `GET /api/quizzes/results/:id` - Get single result
- `DELETE /api/quizzes/:id` - Delete quiz

### Dashboard
- `GET /api/dashboard/overview` - Get dashboard overview
- `GET /api/dashboard/stats` - Get detailed statistics

## 🔑 Getting Google Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add it to your backend `.env` file

## 📝 Usage Guide

### 1. Register/Login
- Create an account or login with existing credentials
- Authentication token is stored securely

### 2. Upload Documents
- Go to Documents page
- Click "Upload Document"
- Select PDF or TXT file (max 10MB)
- Wait for text extraction

### 3. Generate Study Materials
- Click on a document to view details
- Use tabs to access different AI features:
  - **Flashcards**: Generate study flashcards
  - **Quiz**: Create multiple-choice quiz
  - **Summary**: Get document summary
  - **AI Chat**: Chat about document content

### 4. Study
- **Flashcards**: Review cards, mark as favorite, track progress
- **Quizzes**: Take quizzes, view results with explanations
- **Dashboard**: Monitor learning statistics

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check MONGODB_URI in `.env`
- For cloud MongoDB, whitelist your IP

### AI Generation Fails
- Verify GEMINI_API_KEY is correct
- Check internet connection
- Ensure document has extractable text

### File Upload Issues
- Check file size (max 10MB)
- Ensure file is PDF or TXT format
- Verify uploads folder has write permissions

## 📄 License

This project is licensed under the ISC License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 🙏 Acknowledgments

- Built following the tutorial from YouTube
- Powered by Google Gemini AI
- Made with ❤️ for students everywhere
