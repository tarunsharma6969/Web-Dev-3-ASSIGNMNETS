# Assignment 4: NexusConnect — Secure Communication & Workspace API

**Student Name:** Tarun Sharma  
**Roll Number:** 2501010034  
**Course:** Web Development III (Unit 4)  

---

## Project Overview
**NexusConnect** is a modular, production-structured backend service built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, **JWT**, **bcrypt**, **Socket.IO**, and Node.js **EventEmitter**. 

The platform implements stateless user authentication, Role-Based Access Control (RBAC), ownership-enforced CRUD operations for personal notes/memos with tagging and priority support, and real-time multi-room WebSocket messaging with typing indicators and event-driven audit logging.

---

## Key Features & Architecture
- **Modular MVC-Service Layout (`src/`)**: Clean separation of database configuration, Mongoose schemas, JWT/RBAC middleware, route controllers, and domain event listeners.
- **Stateless JWT Authentication**: Secure user registration and login using `bcrypt` password hashing (12 salt rounds) and signed Bearer/cookie JWT tokens.
- **Role-Based Access Control (RBAC)**: Middleware guards enforcing `member` and `admin` privileges across personal and administrative endpoints.
- **Protected Note Management**: Full CRUD lifecycle (`/api/notes`) with strict owner verification, optional tags, priority levels (`low`, `medium`, `high`), and a dedicated admin audit endpoint (`/api/notes/admin/overview`).
- **Real-Time Socket.IO Channels**: Authenticated or guest WebSocket connections supporting dynamic room switching (`join_channel`), live messaging (`send_message`), typing notifications (`user_typing`), and system broadcasts.
- **Event-Driven Domain Telemetry**: Decoupled Node.js `EventEmitter` (`src/events/domainEmitter.js`) tracking registration, sign-ins, note mutations, and channel traffic.

---

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js v5
- **Database & ODM:** MongoDB, Mongoose
- **Authentication & Security:** `jsonwebtoken`, `bcrypt`, `dotenv`
- **Real-Time Engine:** Socket.IO
- **Event Architecture:** Node.js native `events` (`EventEmitter`)

---

## Directory Structure
```text
webdev3-assignment4-tarun/
├── README.md
└── nexus-connect-api/
    ├── scripts/
    │   └── simulate-chat.js
    ├── src/
    │   ├── config/
    │   │   └── database.js
    │   ├── controllers/
    │   │   ├── authController.js
    │   │   └── noteController.js
    │   ├── events/
    │   │   └── domainEmitter.js
    │   ├── middleware/
    │   │   └── authGuard.js
    │   ├── models/
    │   │   ├── Note.js
    │   │   └── User.js
    │   ├── routes/
    │   │   ├── authRoutes.js
    │   │   └── noteRoutes.js
    │   └── app.js
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── package.json
    └── server.js
```

---

## Setup & Execution Guide

### 1. Install Dependencies
```bash
cd nexus-connect-api
npm install
```

### 2. Configure Environment Variables
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or update `MONGO_URI` in `.env` with your MongoDB Atlas connection string):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/nexus_connect_db
JWT_SECRET=nexus_connect_super_secret_key_2026
JWT_EXPIRES_IN=2h
```

### 3. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Standard execution
npm start
```

### 4. Test Real-Time Socket.IO Chat
In a separate terminal window (while the server is running):
```bash
npm run test:chat
```

---

## REST API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new account (`username`, `email`, `password`, optional `role`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return signed JWT token |
| `GET` | `/api/auth/me` | Protected | Retrieve current authenticated user profile |

### Notes Workspace (`/api/notes`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/notes` | Protected | Create a new personal note (`title`, `content`, optional `tags`, `priority`) |
| `GET` | `/api/notes` | Protected | Fetch all notes owned by the logged-in user (or all notes if `admin`) |
| `GET` | `/api/notes/:id` | Protected | Retrieve a single note by ID (owner or `admin` only) |
| `PUT` | `/api/notes/:id` | Protected | Update an existing note (owner or `admin` only) |
| `DELETE` | `/api/notes/:id` | Protected | Delete a note (owner or `admin` only) |
| `GET` | `/api/notes/admin/overview` | Admin Only | RBAC-protected endpoint returning system-wide note count and records |

---

## Verification & Screenshots Checklist
When capturing screenshots for submission (using Postman / Thunder Client / VS Code Terminal):
1. `POST /api/auth/register` — `201 Created` response
2. `POST /api/auth/login` — `200 OK` response displaying the generated JWT
3. `GET /api/notes` (without Authorization header) — `401/403` access denied response
4. `POST /api/notes` (with `Bearer <token>`) — `201 Created` note payload
5. `GET /api/notes` (with `Bearer <token>`) — `200 OK` list of user notes
6. Terminal output showing MongoDB connection, EventEmitter logs, and `npm run test:chat` real-time messages
