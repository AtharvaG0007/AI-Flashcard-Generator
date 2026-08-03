# 🧠 AI Flashcard Generator

> An AI-powered learning platform that transforms notes, PDFs, images, websites, and transcripts into intelligent flashcards, quizzes, and personalized study sessions.

![React](https://img.shields.io/badge/React-19-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Vite](https://img.shields.io/badge/Vite-6-purple)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-orange)
![Gemini](https://img.shields.io/badge/Google-Gemini_2.5_Flash-green)
![License](https://img.shields.io/badge/License-MIT-success)

---

# 📖 Project Overview

AI Flashcard Generator is a modern full-stack web application designed to help students learn faster using Artificial Intelligence.

Instead of manually creating flashcards, users can upload learning material from multiple sources, and the application automatically generates structured flashcards using Google's Gemini AI.

The platform also includes intelligent study tools such as quiz mode, tutor chat, spaced learning, and study progress analytics.

---

# ✨ Features

## 🤖 AI Flashcard Generation

Generate flashcards from:

* 📄 Plain Text
* 📕 PDF Documents
* 🖼 Images (OCR)
* 🌐 Website Content
* 🎥 Video/Transcript Content

Generated flashcards include:

* Question & Answer
* Multiple Choice Questions
* Fill in the Blank
* True / False
* Difficulty Level
* Topic Detection
* AI Explanation
* AI Summary
* Tags

---

## 📚 Flashcard Deck Management

* Create unlimited decks
* Organize by subject
* Search flashcards
* Filter by topic
* Edit flashcards
* Delete flashcards
* Bookmark important cards
* Favorite cards
* Share decks

---

## 🎯 Study Mode

Interactive learning experience with:

* Flashcard flipping
* Progress tracking
* Study streaks
* Weak topic detection
* Smart review sessions

---

## 📝 Quiz Mode

Practice automatically generated quizzes.

Features include:

* MCQ quizzes
* Timer
* Score calculation
* Answer review
* Performance analytics

---

## 💬 AI Tutor Chat

Ask follow-up questions about uploaded study material.

The AI tutor can:

* Explain concepts
* Answer questions
* Simplify difficult topics
* Provide learning guidance

---

## 📊 Progress Tracking

Track your learning journey through:

* Daily study sessions
* Quiz scores
* Flashcards completed
* Study streaks
* Learning statistics
* Topic mastery

---

# 🏗 Repository Structure

```text
AI-Flashcard-Generator/
│
├── client/                 # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
├── server/                 # Express Backend
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   └── package.json
│
├── package.json            # Root workspace configuration
├── README.md
└── .gitignore
```

---

# 🛠 Tech Stack

## Frontend

* React 19
* Vite
* TypeScript
* Tailwind CSS
* Firebase Authentication
* Firebase Storage
* React Router
* TanStack React Query
* Zustand
* React Hook Form

---

## Backend

* Express
* TypeScript
* tsx
* Firebase Admin SDK
* Firestore
* Firebase Authentication
* Firebase Storage
* Google Gemini AI
* Multer
* pdf-parse
* tesseract.js

---

# 📦 Workspace Structure

The repository uses **npm workspaces**.

```
Root
├── client
└── server
```

The root `package.json` manages both applications, allowing shared workspace commands for installation, development, and builds.

---

# 🚀 Installation

## 1. Clone the repository

```bash
git clone https://github.com/your-username/AI-Flashcard-Generator.git

cd AI-Flashcard-Generator
```

## 2. Install dependencies

```bash
npm install
```

The root workspace installs dependencies for both:

* `client`
* `server`

---

# ⚙ Environment Variables

Create a `.env` file inside the **server** directory before running the application.

```env
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,https://ai-flashcard-generator-weld.vercel.app

FIREBASE_CLIENT_EMAIL=

FIREBASE_PRIVATE_KEY=

FIREBASE_PROJECT_ID=

FIREBASE_STORAGE_BUCKET=

GEMINI_API_KEY=

NODE_ENV=development

PORT=5000
```

> **Important:** Never commit your `.env` file or Firebase service account credentials. Use `.env.example` as a template and add `.env` to `.gitignore`.

---

# 💻 Development

Run the frontend only:

```bash
npm run dev:client
```

Run the backend only:

```bash
npm run dev:server
```

Run both simultaneously:

```bash
npm run dev
```

---

# 🏗 Build

Build the complete project:

```bash
npm run build
```

---

# ✅ Type Checking

```bash
npm run typecheck
```

---

# 🧹 Linting

```bash
npm run lint
```

---

# 🤖 AI Backend

The backend integrates **Google Gemini 2.5 Flash** using the official `@google/generative-ai` SDK.

### AI Responsibilities

* Generate flashcards
* Create quizzes
* Summarize notes
* Explain concepts
* Tutor chat responses
* Detect topics
* Generate structured study content

All AI-generated flashcards are returned as structured **JSON**, making them easy to store, edit, and render in the frontend.

---

# 🌐 API Routes

The backend exposes REST endpoints for features including:

```
POST   /api/generate

GET    /api/flashcards
POST   /api/flashcards
PUT    /api/flashcards/:id
DELETE /api/flashcards/:id

GET    /api/progress

POST   /api/tutor
```

---

# 🔍 Document Processing

The backend supports multiple input formats.

### PDF

Uses:

* `pdf-parse`

to extract text before AI processing.

### Images

Uses:

* `tesseract.js`

to perform OCR and convert images into text for flashcard generation.

### File Uploads

Uploads are handled securely using:

* `multer`

---

# 🔐 Authentication

Authentication is powered by Firebase Authentication.

Supported features:

* Email & Password
* Google Sign-In (optional)
* Protected routes
* Secure token verification

---

# ☁ Firebase Integration

The application is designed for cloud deployment using Firebase services.

* Firestore Database
* Firebase Authentication
* Firebase Storage

---

# 📈 Production Notes

* **Node.js 20.19.0 or later is required.**
* Configure all required environment variables before starting the application.
* Never commit secrets such as `.env` files or Firebase service account credentials.
* The architecture is production-oriented, modular, and ready for deployment with cloud-hosted Firebase services and Google Gemini API integration.

---

# 📜 License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.

---

# 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

# ⭐ Support

If you find this project useful, consider giving it a **⭐ Star** on GitHub. It helps others discover the project and supports future development.
