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
- [Deployment](#deployment)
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

### End-to-end flow

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as React Frontend
    participant B as Express API
    participant AI as OpenRouter (GPT-4o-mini)
    participant D as MongoDB

    rect rgb(240, 248, 255)
    Note over U,D: 1. Authentication
    U->>F: Continue with Google
    F->>F: Firebase popup sign-in
    F->>B: POST /api/auth/google
    B->>D: Find or create user (100 starting credits)
    B-->>F: User profile + JWT cookie (7 days)
    end

    rect rgb(245, 255, 245)
    Note over U,D: 2. Interview setup
    opt Resume provided
        U->>F: Upload PDF resume
        F->>B: POST /api/interview/resume
        B->>B: Extract text with pdfjs-dist
        B->>AI: Parse role, experience, projects, skills
        B-->>F: Parsed profile + resume text
    end
    U->>F: Select role, experience, mode
    F->>B: POST /api/interview/generate-questions
    alt Credits below 50
        B-->>F: 400 Not enough credits
    else Sufficient credits
        B->>AI: Generate 5 questions
        B->>D: Deduct 50 credits, save interview
        B-->>F: interviewId + questions
    end
    end

    rect rgb(255, 250, 240)
    Note over U,D: 3. Interview session
    loop For each of the 5 questions
        F->>U: Speak question, start countdown
        U->>F: Answer by voice or text
        F->>B: POST /api/interview/submit-answer
        alt No answer or time exceeded
            B->>D: Store score 0 with feedback
        else Answer within time limit
            B->>AI: Score confidence, communication, correctness
            B->>D: Store answer, scores, feedback
        end
        B-->>F: Feedback
    end
    end

    rect rgb(250, 245, 255)
    Note over U,D: 4. Report
    F->>B: POST /api/interview/finish
    B->>D: Average scores, status = completed
    B-->>F: Final score + question-wise results
    U->>F: Review charts, export PDF
    end
```

### Stage summary

| Stage | What happens | Backend endpoints |
|---|---|---|
| **1. Sign in** | Google Sign-In through Firebase; the backend creates the user on first login and sets a 7-day session cookie | `POST /api/auth/google` |
| **2. Setup** | Optional resume upload and parsing, then role, experience, and interview mode selection. Question generation requires at least 50 credits and deducts 50 | `POST /api/interview/resume`, `POST /api/interview/generate-questions` |
| **3. Interview** | Five questions with difficulty easy, easy, medium, medium, hard and time limits of 60, 60, 90, 90, 120 seconds. Each answer is scored from 0 to 10 on confidence, communication, and correctness | `POST /api/interview/submit-answer` |
| **4. Report** | Scores are averaged into a final result, shown with charts, and exportable as a PDF. Past reports remain available from the history page | `POST /api/interview/finish`, `GET /api/interview/report/:id`, `GET /api/interview/get-interview` |
| **Credits** | Additional credits can be purchased through Razorpay. Payment signatures are verified on the server before credits are added | `POST /api/payment/order`, `POST /api/payment/verify` |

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

Create `server/.env`:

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

> `PORT` defaults to `6000` on the server, while the frontend falls back to `http://localhost:8000`. Setting `PORT=8000` keeps them aligned.
>
> Variables prefixed with `VITE_` are bundled into the browser build, so keep secrets such as `RAZORPAY_KEY_SECRET` in the backend only.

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

The app is now available at **http://localhost:5173**, which is the origin allowed by the backend CORS configuration.

---

## Deployment

| Layer | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://interview-iq-gray-iota.vercel.app |
| Backend | Render | https://interview-iq-backend-bevt.onrender.com |
| Database | MongoDB | Configured through `MONGODB_URL` |

Set the backend variables on the server host and the `VITE_*` variables on the frontend host, with `VITE_API_URL` pointing to the deployed backend. The backend CORS allow-list currently includes `http://localhost:5173` and the Vercel frontend URL above, so a different frontend domain must be added in `server/index.js`.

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
