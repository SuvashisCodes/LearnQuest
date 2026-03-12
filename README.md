# ⚡ CodeQuest — Gamified Learning Platform

> **Learn. Code. Earn.** A full-stack gamified learning platform with real-time code evaluation, reward redemption, and competitive leaderboards.

---

## 🏗️ Architecture

```
                     ┌─────────────────────┐
                     │   Browser / Client   │
                     └─────────┬───────────┘
                               │ HTTP
                     ┌─────────▼───────────┐
                     │  Frontend (React)   │  :3000
                     │  Vite + Tailwind    │
                     └──────┬──────┬───────┘
                            │      │
                   /api/*   │      │  /engine/*
                            │      │
             ┌──────────────▼──┐  ┌▼────────────────────┐
             │  Backend        │  │  Learning Engine     │
             │  Spring Boot    │  │  Python FastAPI      │
             │  JWT Auth       │  │  Code Evaluator      │
             │  REST API  :8080│  │  Hint Generator :8000│
             └──────────┬──────┘  └──────────────────────┘
                        │
               ┌────────▼────────┐
               │   MySQL 8.0     │
               │   suvasiush DB  │
               └─────────────────┘
```

---

## 📦 Project Structure

```
/
├── frontend/           React + Vite + Tailwind CSS
├── backend/            Java Spring Boot 3.2
├── learning-engine/    Python FastAPI
├── database/           MySQL schema + seed data
├── docker/             (configs)
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start (Docker)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/) ≥ 2

### Run Everything

```bash
git clone <repo-url>
cd Suvasiush-2

docker compose up --build
```

| Service         | URL                        |
|-----------------|----------------------------|
| Frontend        | http://localhost:3000      |
| Backend API     | http://localhost:8080      |
| Learning Engine | http://localhost:8000      |
| MySQL           | localhost:3306             |

---

## 🛠️ Manual Setup

### Database

```bash
mysql -u root -p < database/schema.sql
```

### Python Learning Engine

```bash
cd learning-engine
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Java Spring Boot Backend

```bash
cd backend
# Update src/main/resources/application.properties with local DB settings
./mvnw spring-boot:run
# or: mvn spring-boot:run
```

### React Frontend

```bash
cd frontend
npm install

# Create .env.local:
echo "VITE_API_URL=http://localhost:8080" > .env.local

npm run dev
# App available at http://localhost:5173
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint       | Auth | Description     |
|--------|----------------|------|-----------------|
| POST   | /auth/signup   | No   | Create account  |
| POST   | /auth/login    | No   | Login & get JWT |

### Courses

| Method | Endpoint                      | Auth | Description              |
|--------|-------------------------------|------|--------------------------|
| GET    | /courses                      | Yes  | List all courses         |
| GET    | /course/{id}/questions        | Yes  | Get questions for course |
| POST   | /submit-answer                | Yes  | Submit question answer   |

### Rewards

| Method | Endpoint        | Auth | Description          |
|--------|-----------------|------|----------------------|
| GET    | /rewards        | Yes  | List all rewards     |
| POST   | /redeem-reward  | Yes  | Redeem a reward      |

### Leaderboard

| Method | Endpoint              | Auth | Description              |
|--------|-----------------------|------|--------------------------|
| GET    | /leaderboard          | Yes  | Global top 20            |
| GET    | /leaderboard?type=weekly | Yes | Weekly top 20         |

### User

| Method | Endpoint        | Auth | Description          |
|--------|-----------------|------|----------------------|
| GET    | /profile        | Yes  | Get user profile     |
| GET    | /user-progress  | Yes  | Get detailed progress|

### Learning Engine

| Method | Endpoint              | Auth | Description               |
|--------|-----------------------|------|---------------------------|
| POST   | /evaluate             | No   | Evaluate code/answer      |
| POST   | /hints                | No   | Get hints for question    |
| POST   | /difficulty           | No   | Get adaptive difficulty   |
| GET    | /health               | No   | Health check              |

---

## 🎮 Gamification Features

| Feature          | Description                                                |
|------------------|------------------------------------------------------------|
| **Points**       | Easy=10pts, Medium=20pts, Hard=50pts per correct answer    |
| **Levels**       | 1→2:100pts, 2→3:300pts, 3→4:600pts, 4→5:1000pts          |
| **Streaks**      | Daily login & solve streaks tracked                        |
| **Leaderboard**  | Global and weekly rankings with top-20                     |
| **Achievements** | 5 badges: First Steps, Point Collector, Century Club, etc  |
| **Rewards Store**| 5 redeemable rewards from 30pts (badge) to 500pts (t-shirt)|

---

## 🔐 Environment Variables

### Backend (`backend/src/main/resources/application.properties`)

| Variable              | Default                                    | Description            |
|-----------------------|--------------------------------------------|------------------------|
| `DB_USERNAME`         | root                                       | MySQL username         |
| `DB_PASSWORD`         | password                                   | MySQL password         |
| `JWT_SECRET`          | mySecretKey256BitsLongForHS256Algorithm123456 | JWT signing secret  |
| `LEARNING_ENGINE_URL` | http://learning-engine:8000                | Learning engine URL    |

### Frontend

| Variable        | Default                  | Description            |
|-----------------|--------------------------|------------------------|
| `VITE_API_URL`  | /api                     | Backend API base URL   |

---

## 🧱 Tech Stack

| Layer            | Technology                              |
|------------------|-----------------------------------------|
| Frontend         | React 18, Vite, Tailwind CSS, CodeMirror|
| Backend          | Java 17, Spring Boot 3.2, Spring Security|
| Learning Engine  | Python 3.11, FastAPI, Pydantic v2       |
| Database         | MySQL 8.0                               |
| Auth             | JWT (JJWT 0.11.5), BCrypt               |
| Containerization | Docker, Docker Compose                  |

---

## 📝 License

MIT © CodeQuest Contributors