# Workout Logger: Full-Stack Flask Auth App

A full-stack workout tracker with **secure session-based authentication**. Users sign up, log in, and manage their own workouts. The **Flask REST API** makes sure nobody can see or change another user's data, and a **React** client sits on top.

## Features

- **Authentication:** sign up, log in, log out and stay logged in, using Flask sessions
- **Password security:** passwords are hashed with bcrypt and never returned by the API
- **User-owned data:** every workout belongs to one user, and other users get `404` on it
- **Full CRUD on workouts:** create, list, view, update and delete
- **Validation:** required fields, positive durations and `YYYY-MM-DD` dates, with clear `422` error messages
- **Pagination:** `GET /workouts?page=1&per_page=10`, newest first
- **13 pytest tests** covering auth, CRUD, validation, pagination and access control

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Python, Flask, Flask-RESTful, Flask-SQLAlchemy, Flask-Migrate, Flask-Bcrypt, Flask-CORS |
| Database | SQLite (configurable with `DATABASE_URL`) |
| Frontend | React, React Router, styled-components |
| Testing | pytest |

## Project structure

```
.
├── requirements.txt
├── server/
│   ├── app.py            # API routes (Flask-RESTful resources)
│   ├── config.py         # app, database, bcrypt and CORS setup
│   ├── models.py         # User and Workout models with validations
│   ├── seed.py           # demo user and sample workouts
│   ├── migrations/       # Alembic migrations
│   └── tests/            # pytest suite
└── client-with-sessions/ # React client
```

## Getting started

Requires Python 3.10+ and Node.js 18+.

### 1. Backend

```bash
git clone https://github.com/M-yakin/workout-logger-flask-auth.git
cd workout-logger-flask-auth
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

cd server
export FLASK_APP=app.py           # Windows PowerShell: $env:FLASK_APP="app.py"
flask db upgrade
python seed.py
python app.py
```

The API runs at `http://localhost:5555`. The seed creates a demo user: **yakin / password123**.

For real use, set your own secret key first: `export SECRET_KEY="something-long-and-random"`.

### 2. Frontend

In a second terminal:

```bash
cd client-with-sessions
npm install
npm start
```

The app opens at `http://localhost:4000` and sends API requests to port 5555 through the proxy.

### 3. Tests

```bash
cd server
python -m pytest
```

## API endpoints

| Method | Endpoint | Auth | Description | Success | Errors |
|---|---|---|---|---|---|
| POST | `/signup` | No | Create an account and log in | 201 | 422 |
| POST | `/login` | No | Log in | 200 | 401 |
| DELETE | `/logout` | No | Log out | 204 | |
| GET | `/me` or `/check_session` | Yes | Current user | 200 | 401 |
| GET | `/workouts?page=&per_page=` | Yes | List your workouts, newest first | 200 | 401 |
| POST | `/workouts` | Yes | Create a workout | 201 | 401, 422 |
| GET | `/workouts/<id>` | Yes | View one of your workouts | 200 | 401, 404 |
| PATCH | `/workouts/<id>` | Yes | Update any field of a workout | 200 | 401, 404, 422 |
| DELETE | `/workouts/<id>` | Yes | Delete a workout | 204 | 401, 404 |

### Example request

```http
POST /workouts
Content-Type: application/json

{
  "exercise": "Bench Press",
  "duration_minutes": 45,
  "notes": "Pushed for heavy triples.",
  "date": "2026-12-14"
}
```

```json
{
  "id": 1,
  "exercise": "Bench Press",
  "duration_minutes": 45,
  "notes": "Pushed for heavy triples.",
  "date": "2026-12-14",
  "user_id": 1
}
```

## How authentication works

1. On sign-up, the password goes through a write-only `password_hash` property that stores a bcrypt hash. Reading it raises an error.
2. On sign-up or log-in, the user's id is stored in a signed Flask session cookie.
3. A `login_required` decorator protects every workout route and returns `401` when no one is logged in.
4. Every workout query filters by the logged-in user's id, so other users' workouts behave as if they don't exist (`404`).

## What I learned

- Designing a REST API with proper status codes and error messages
- Secure password storage and session-based authentication
- Scoping every database query to the current user to prevent data leaks
- Database migrations with Alembic, and testing a Flask API with pytest

## Author

**Yakin**: [github.com/M-yakin](https://github.com/M-yakin)
