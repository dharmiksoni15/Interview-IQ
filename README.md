<div align="center">

# Interview-IQ

**AI-powered mock interview platform with voice interaction, resume-aware questions, and scored performance reports.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://interview-iq-gray-iota.vercel.app)
[![Repository](https://img.shields.io/badge/GitHub-Interview--IQ-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/dharmiksoni15/Interview-IQ)

![React](https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=flat&logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase_Auth-FFCA28?style=flat&logo=firebase&logoColor=black)
![Razorpay](https://img.shields.io/badge/Razorpay-0C2451?style=flat&logo=razorpay&logoColor=white)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Application Workflow](#application-workflow)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Overview

Interview-IQ helps students and job seekers practice interviews. A user signs in with Google, optionally uploads a resume (PDF), picks a role, experience level, and interview type (Technical or HR), and receives five AI-generated questions. Questions are read aloud by the browser, answers can be dictated by voice, each answer is scored by an LLM, and a final report with charts can be downloaded as a PDF.

The app runs on a credit system: new users start with 100 credits, each interview costs 50, and more credits can be bought through Razorpay.

**Live demo:** https://interview-iq-gray-iota.vercel.app

---

## Key Features

| Area | What is implemented |
|---|---|
| **Authentication** | Google Sign-In via Firebase Authentication; the backend issues a JWT (7-day expiry) stored in a cookie |
| **Resume analysis** | PDF upload (max 5 MB), text extraction with `pdfjs-dist`, and AI extraction of role, experience, projects, and skills |
| **Question generation** | 5 questions per interview, personalised from role, experience, mode, projects, skills, and resume text, with difficulty progression (easy, easy, medium, medium, hard) |
| **Interview modes** | Technical and HR |
| **Timed answers** | Per-question time limits of 60 / 60 / 90 / 90 / 120 seconds, with a circular countdown timer |
| **Voice interaction** | Questions spoken via the browser Speech Synthesis API; answers dictated via the browser Speech Recognition API (`webkitSpeechRecognition`, so Chromium-based browsers); AI interviewer avatar videos |
| **AI evaluation** | Each answer is scored 0–10 on confidence, communication, and correctness, with short written feedback. Empty or over-time answers score 0 |
| **Reports** | Final score, per-metric averages, question-wise breakdown, progress charts (Recharts), and PDF export (jsPDF + jspdf-autotable) |
| **History** | List of past interviews with role, experience, mode, score, and status |
| **Credits & payments** | Starter and Pro credit packs through Razorpay, with server-side HMAC signature verification before credits are added |

---

## Technology Stack

**Frontend**

![React](https://img.shields.io/badge/-React_19-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/-Vite_7-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/-Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)

React 19, Vite 7, Tailwind CSS 4, React Router 7, Redux Toolkit, Axios, Firebase SDK, Motion (animations), Recharts, jsPDF, react-circular-progressbar, react-icons.

**Backend**

Node.js (ES modules), Express 5, MongoDB with Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `cookie-parser`, `cors`, Multer (file upload), `pdfjs-dist` (PDF text extraction), Razorpay SDK, Axios, dotenv, nodemon (dev).

**External services**

| Service | Purpose |
|---|---|
| Firebase Authentication | Google Sign-In on the client |
| OpenRouter | LLM access; the backend calls the `openai/gpt-4o-mini` model |
| Razorpay | Credit purchases (INR) |
| MongoDB | Persistent storage for users, interviews, and payments |

**Hosting:** Vercel (frontend) and Render (backend).

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["React Frontend (Vercel)"]
        UI["Pages & Components<br/>Redux state"]
        FB["Firebase SDK"]
        RZ["Razorpay Checkout"]
    end

    subgraph Server["Express Backend (Render)"]
        API["REST API<br/>/api/auth · /api/user<br/>/api/interview · /api/payment"]
        MW["isAuth middleware<br/>(JWT cookie)"]
        PDF["Multer + pdfjs-dist"]
    end

    DB[("MongoDB<br/>Users · Interviews · Payments")]
    GA["Firebase Authentication<br/>(Google Sign-In)"]
    OR["OpenRouter API<br/>openai/gpt-4o-mini"]
    RP["Razorpay API"]

    FB -- "Google popup sign-in" --> GA
    UI -- "Axios + credentials" --> API
    API --> MW
    API --> PDF
    API <--> DB
    API -- "chat completions" --> OR
    API -- "create order" --> RP
    RZ -- "payment" --> RP
    UI -- "launches" --> RZ
```

---

## Application Workflow

```mermaid
sequenceDiagram
    actor U as User
    participant F as React Frontend
    participant B as Express API
    participant AI as OpenRouter
    participant D as MongoDB

    U->>F: Sign in with Google
    F->>B: POST /api/auth/google (name, email)
    B->>D: Find or create user (100 credits)
    B-->>F: User + JWT cookie

    opt Resume upload
        U->>F: Upload PDF
        F->>B: POST /api/interview/resume
        B->>AI: Extract role, experience, projects, skills
        B-->>F: Parsed profile + resume text
    end

    U->>F: Choose role, experience, mode
    F->>B: POST /api/interview/generate-questions
    B->>AI: Generate 5 questions
    B->>D: Deduct 50 credits, save interview
    B-->>F: interviewId + questions

    loop Each question
        U->>F: Answer (typed or voice)
        F->>B: POST /api/interview/submit-answer
        B->>AI: Score confidence, communication, correctness
        B->>D: Save answer, scores, feedback
        B-->>F: Feedback
    end

    F->>B: POST /api/interview/finish
    B->>D: Compute final score, mark completed
    B-->>F: Aggregated report
    U->>F: View charts / download PDF
```

---

## Project Structure

```
Interview-IQ/
├── client/                          # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # Images and AI interviewer videos
│   │   ├── components/
│   │   │   ├── AuthModel.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Step1SetUp.jsx       # Role / experience / mode / resume upload
│   │   │   ├── Step2Interview.jsx   # Voice interview session
│   │   │   ├── Step3Report.jsx      # Charts + PDF export
│   │   │   └── Timer.jsx
│   │   ├── pages/
│   │   │   ├── Auth.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── InterviewHistory.jsx
│   │   │   ├── InterviewPage.jsx
│   │   │   ├── InterviewReport.jsx
│   │   │   └── Pricing.jsx
│   │   ├── redux/                   # store.js, userSlice.js
│   │   ├── utils/firebase.js
│   │   ├── App.jsx                  # Routes + API base URL
│   │   └── main.jsx
│   ├── index.html                   # Loads Razorpay checkout script
│   ├── vite.config.js
│   └── package.json
│
└── server/                          # Express backend
    ├── config/
    │   ├── connectDb.js
    │   └── token.js                 # JWT generation
    ├── controllers/
    │   ├── auth.controller.js
    │   ├── interview.controller.js
    │   ├── payment.controller.js
    │   └── user.controller.js
    ├── middlewares/
    │   ├── isAuth.js                # JWT cookie verification
    │   └── multer.js                # PDF upload (5 MB limit)
    ├── models/
    │   ├── interview.model.js
    │   ├── payment.model.js
    │   └── user.model.js
    ├── routes/
    │   ├── auth.route.js
    │   ├── interview.route.js
    │   ├── payment.route.js
    │   └── user.route.js
    ├── services/
    │   ├── openRouter.service.js
    │   └── razorpay.service.js
    ├── public/                      # Temporary upload directory
    ├── index.js                     # App entry point
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18 or later and npm
- A MongoDB connection string (local MongoDB or a hosted cluster)
- A Firebase project with Google Sign-In enabled
- An OpenRouter API key
- Razorpay test-mode keys (only needed to test payments)

### 1. Clone the repository

```bash
git clone https://github.com/dharmiksoni15/Interview-IQ.git
cd Interview-IQ
```

### 2. Backend setup

```bash
cd server
npm install
```

Create `server/.env` (see [Environment Variables](#environment-variables)):

```env
PORT=8000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
OPENROUTER_API_KEY=your_openrouter_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Start the server:

```bash
npm run dev
```

> The server falls back to port `6000` if `PORT` is not set, while the frontend falls back to `http://localhost:8000`. Setting `PORT=8000` keeps both aligned.

### 3. Frontend setup

Open a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_APIKEY=your_firebase_web_api_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

Start the dev server:

```bash
npm run dev
```

### 4. Open the app

Visit **http://localhost:5173**. The backend CORS configuration allows this origin.

### Available scripts

| Location | Command | Description |
|---|---|---|
| `server/` | `npm run dev` | Start the API with nodemon |
| `client/` | `npm run dev` | Start the Vite dev server |
| `client/` | `npm run build` | Production build |
| `client/` | `npm run preview` | Preview the production build |
| `client/` | `npm run lint` | Run ESLint |

---

## Environment Variables

### Backend (`server/.env`) — private secrets, never commit

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URL` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify session JWTs |
| `OPENROUTER_API_KEY` | Yes | OpenRouter API key for question generation, resume parsing, and answer scoring |
| `RAZORPAY_KEY_ID` | For payments | Razorpay key ID used to create orders |
| `RAZORPAY_KEY_SECRET` | For payments | Razorpay secret used to create orders and verify payment signatures |
| `PORT` | No | Server port (defaults to `6000`) |

### Frontend (`client/.env`) — exposed to the browser

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | Backend base URL (defaults to `http://localhost:8000`) |
| `VITE_FIREBASE_APIKEY` | Yes | Firebase web API key for Google Sign-In |
| `VITE_RAZORPAY_KEY_ID` | For payments | Razorpay **public** key ID for the checkout widget |

> Vite exposes every `VITE_*` variable to the browser bundle. Never place secrets in `client/.env`. `RAZORPAY_KEY_SECRET` belongs only in the backend.

---

## API Reference

**Base URL (production):** `https://interview-iq-backend-bevt.onrender.com`

Protected routes read a JWT from the `token` cookie. Requests from the frontend are sent with `withCredentials: true`.

### Auth — `/api/auth`

| Method | Endpoint | Auth | Purpose | Body |
|---|---|---|---|---|
| `POST` | `/api/auth/google` | No | Find or create a user by email and set the session cookie. Returns the user object | `{ name, email }` |
| `GET` | `/api/auth/logout` | No | Clear the session cookie | — |

### User — `/api/user`

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/user/current-user` | Yes | Return the logged-in user (`name`, `email`, `credits`) |

### Interview — `/api/interview`

| Method | Endpoint | Auth | Purpose | Request |
|---|---|---|---|---|
| `POST` | `/api/interview/resume` | Yes | Extract text from a PDF resume and parse role, experience, projects, skills | `multipart/form-data` with file field `resume` (max 5 MB) |
| `POST` | `/api/interview/generate-questions` | Yes | Create an interview with 5 AI-generated questions and deduct 50 credits. Returns `400` if credits are below 50 | `{ role, experience, mode, resumeText?, projects?, skills? }` (`role`, `experience`, `mode` required; `mode` is `HR` or `Technical`) |
| `POST` | `/api/interview/submit-answer` | Yes | Score one answer with AI and store feedback | `{ interviewId, questionIndex, answer, timeTaken }` |
| `POST` | `/api/interview/finish` | Yes | Aggregate scores, mark the interview `completed`, return the report | `{ interviewId }` |
| `GET` | `/api/interview/get-interview` | Yes | List the current user's interviews (newest first) with `role`, `experience`, `mode`, `finalScore`, `status`, `createdAt` | — |
| `GET` | `/api/interview/report/:id` | Yes | Return `finalScore`, average confidence / communication / correctness, and question-wise results | URL param `id` |

### Payment — `/api/payment`

| Method | Endpoint | Auth | Purpose | Body |
|---|---|---|---|---|
| `POST` | `/api/payment/order` | Yes | Create a Razorpay order (INR) and a `created` payment record | `{ planId, amount, credits }` |
| `POST` | `/api/payment/verify` | Yes | Verify the Razorpay HMAC-SHA256 signature, mark the payment `paid`, and add credits to the user. Returns the updated user | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` |

---

## Data Models

| Model | Fields |
|---|---|
| **User** | `name`, `email` (unique), `credits` (default 100), timestamps |
| **Interview** | `userId`, `role`, `experience`, `mode` (`HR` \| `Technical`), `resumeText`, `questions[]`, `finalScore`, `status` (`Incompleted` \| `completed`), timestamps |
| **Question** (embedded) | `question`, `difficulty`, `timeLimit`, `answer`, `feedback`, `score`, `confidence`, `communication`, `correctness` |
| **Payment** | `userId`, `planId`, `amount`, `credits`, `razorpayOrderId`, `razorpayPaymentId`, `status` (`created` \| `paid` \| `failed`), timestamps |

### Credit plans (as defined in the frontend)

| Plan | Price | Credits |
|---|---|---|
| Free | ₹0 | 100 (granted on sign-up) |
| Starter Pack | ₹100 | 150 |
| Pro Pack | ₹500 | 650 |

---

## Deployment

| Layer | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://interview-iq-gray-iota.vercel.app |
| Backend | Render | https://interview-iq-backend-bevt.onrender.com |
| Database | MongoDB | Configured through `MONGODB_URL` |

For a deployment, set the backend variables on the server host and the `VITE_*` variables on the frontend host, with `VITE_API_URL` pointing to the deployed backend. The backend CORS allow-list currently includes `http://localhost:5173` and the Vercel frontend URL above, so a different frontend domain must be added in `server/index.js`.

---

## Screenshots

> Screenshots have not been added yet. Replace the placeholders below after capturing them and saving the images in a `docs/screenshots/` folder.

| Landing page | Interview setup |
|---|---|
| ![Landing page](docs/screenshots/home.png) | ![Interview setup](docs/screenshots/setup.png) |

| Live interview | Performance report |
|---|---|
| ![Live interview](docs/screenshots/interview.png) | ![Report](docs/screenshots/report.png) |

| Interview history | Pricing |
|---|---|
| ![History](docs/screenshots/history.png) | ![Pricing](docs/screenshots/pricing.png) |

---

## Future Improvements

- Verify Firebase ID tokens on the backend instead of trusting the name and email sent by the client
- Restrict interview and report access to the owning user and validate request bodies
- Determine credit-pack prices on the server rather than accepting them from the client
- Set `httpOnly` and `secure` flags on the session cookie for production
- Add a production `start` script and automated tests
- Add a fallback for browsers that do not support the Speech Recognition API

---

## Author

**Dharmik Soni** — MCA student and full-stack MERN developer

[![GitHub](https://img.shields.io/badge/GitHub-dharmiksoni15-181717?style=flat&logo=github)](https://github.com/dharmiksoni15)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Dharmik_Soni-0A66C2?style=flat&logo=linkedin)](https://linkedin.com/in/dharmik-soni15)
[![Portfolio](https://img.shields.io/badge/Portfolio-dharmiksoni--portfolio-10b981?style=flat&logo=netlify&logoColor=white)](https://dharmiksoni-portfolio.netlify.app)

Questions or feedback are welcome through [GitHub Issues](https://github.com/dharmiksoni15/Interview-IQ/issues) or LinkedIn.
