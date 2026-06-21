# AI-Powered Resume Analysis Dashboard

A full-stack application that provides intelligent resume parsing, analysis, and actionable insights to help users optimize their CVs. This project utilizes an Express backend for processing PDFs and interfacing with AI services, and a modern Next.js frontend with rich animations and interactive data visualizations.

## Features

- **Automated Resume Parsing**: Upload your resume (PDF) and let the system extract text securely.
- **AI-Powered Insights**: Analyzes the resume using large language models to provide skill gap analysis, recommendations, and tailored feedback.
- **Interactive Dashboard**: View your results via dynamic charts (Recharts) and detailed metrics.
- **Premium UI/UX**: Built with Tailwind CSS and Framer Motion for a fluid, highly-polished interface.
- **Robust Authentication & Storage**: Integrated with Supabase for secure user authentication and data persistence.
- **Production Ready**: Includes Upstash Redis for rate-limiting, Sentry for robust error monitoring, and Pino for structured logging.

## Tech Stack

### Frontend
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **Data Visualization**: Recharts
- **Icons**: Lucide React
- **Auth/Backend**: Supabase SSR

### Backend
- **Framework**: Express.js
- **Language**: TypeScript
- **AI Integration**: OpenAI SDK
- **File Processing**: Multer, `pdf-parse`
- **Validation**: Zod
- **Database/Auth**: Supabase JS
- **Observability**: Sentry, Pino Logging
- **Rate Limiting**: Upstash Redis

## Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- npm, yarn, or pnpm
- Supabase project credentials
- OpenAI API keys
- Upstash Redis credentials
- Sentry DSN (optional, for observability)

### Environment Variables

You will need to set up your environment variables for both the frontend and backend. Create a `.env.local` in the `frontend` directory and `.env` in the `backend` directory.

**Frontend (`frontend/.env.local`):**
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_API_URL=http://localhost:3001 # or your backend URL
```

**Backend (`backend/.env`):**
```env
PORT=3001
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENAI_API_KEY=your_openai_api_key
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
SENTRY_DSN=your_sentry_dsn
```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Truth300/AI-Statistician
   cd cv_resume
   ```

2. Install Backend Dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Install Frontend Dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Application

1. **Start the Backend Server** (from the `backend` directory):
   ```bash
   npm run dev
   ```
   The backend will start on `http://localhost:3001`.

2. **Start the Frontend Application** (from the `frontend` directory):
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:3000`.

## Architecture Overview

1. **Client**: The Next.js frontend handles the user interface, file selection, and displays the interactive dashboard.
2. **API Layer**: The Express backend receives the PDF file upload via Multer, extracts text using `pdf-parse`, and forwards the data to the AI service.
3. **AI Service**: OpenAI generates structured JSON insights based on the parsed resume text.
4. **Data Persistence**: Results and user data are securely stored in Supabase.
5. **Observability**: All requests and background jobs are monitored via Sentry and logged with Pino to ensure system reliability.

## License

This project is licensed under the MIT License.
