# Enterprise AI Chat (EAI Chat)

A production-ready, real-time enterprise chat application with integrated AI features.

## Features

### Core Chat

- Real-time messaging with Socket.io
- Private and group conversations
- Typing indicators
- Read receipts (single tick, double tick, blue tick)
- Message reactions
- Reply to messages
- Online/offline status

### AI Features

- **Smart Reply Suggestions** - AI-generated contextual reply options
- **Message Summarization** - Summarize long conversation threads
- **Language Translation** - Translate messages to 8+ languages
- **Sentiment Analysis** - Detect message tone/mood indicators
- **AI Chatbot** - Built-in AI assistant you can chat with

### Authentication

- Email/password registration and login
- Google OAuth integration
- GitHub OAuth integration
- JWT with refresh token rotation
- Secure httpOnly cookie-based sessions

### Security

- Helmet.js security headers
- CORS configuration
- Rate limiting (auth, API, AI endpoints)
- Input validation with Zod
- Password hashing with bcrypt (12 rounds)
- XSS protection

## Tech Stack

| Layer     | Technology                               |
| --------- | ---------------------------------------- |
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS |
| State     | Zustand                                  |
| Real-time | Socket.io                                |
| Backend   | Express.js, TypeScript                   |
| Database  | MongoDB with Mongoose                    |
| AI        | OpenAI GPT-4o-mini                       |
| Auth      | Passport.js, JWT                         |
| Cache     | Redis (rate limiting)                    |

## Getting Started

### Prerequisites

- Node.js >= 18
- Docker & Docker Compose (for MongoDB + Redis)
- OpenAI API key

### 1. Clone & Install

```bash
cd eai-chat
npm install
```

### 2. Start Infrastructure

```bash
docker-compose up -d
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your actual values (API keys, secrets, etc.)
```

### 4. Run Development

```bash
npm run dev
```

This starts both the backend (port 5000) and frontend (port 5173).

### 5. Open Browser

Navigate to `http://localhost:5173`

## Environment Variables

| Variable               | Description                    |
| ---------------------- | ------------------------------ |
| `MONGODB_URI`          | MongoDB connection string      |
| `JWT_SECRET`           | Secret for access tokens       |
| `JWT_REFRESH_SECRET`   | Secret for refresh tokens      |
| `OPENAI_API_KEY`       | OpenAI API key for AI features |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID         |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret     |
| `GITHUB_CLIENT_ID`     | GitHub OAuth client ID         |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret     |
| `REDIS_URL`            | Redis connection URL           |
| `CLIENT_URL`           | Frontend URL for CORS          |

## Project Structure

```
eai-chat/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # UI components
│   │   │   ├── ai/       # AI feature components
│   │   │   └── chat/     # Chat UI components
│   │   ├── pages/         # Route pages
│   │   ├── services/      # API & socket services
│   │   ├── stores/        # Zustand state stores
│   │   ├── types/         # TypeScript types
│   │   └── utils/         # Utility functions
│   └── ...
├── server/                 # Express backend
│   ├── src/
│   │   ├── config/        # DB, passport config
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Auth, rate limit, validation
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routes
│   │   ├── services/      # AI service
│   │   └── socket/        # Socket.io handlers
│   └── ...
├── docker-compose.yml      # MongoDB + Redis
└── package.json           # Monorepo root
```

## API Endpoints

### Auth

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user
- `GET /api/auth/google` - Google OAuth
- `GET /api/auth/github` - GitHub OAuth

### Chat

- `GET /api/chat/conversations` - List conversations
- `POST /api/chat/conversations` - Create conversation
- `GET /api/chat/conversations/:id/messages` - Get messages (paginated)
- `POST /api/chat/conversations/:id/messages` - Send message
- `PUT /api/chat/conversations/:id/read` - Mark as read
- `GET /api/chat/users/search` - Search users

### AI

- `GET /api/ai/smart-replies/:conversationId` - Get smart reply suggestions
- `GET /api/ai/summarize/:conversationId` - Summarize conversation
- `POST /api/ai/translate` - Translate message
- `POST /api/ai/sentiment` - Analyze sentiment
- `POST /api/ai/chatbot` - AI chatbot

### Socket.io Events

| Event              | Direction       | Description                |
| ------------------ | --------------- | -------------------------- |
| `message:send`     | Client → Server | Send a message             |
| `message:received` | Server → Client | New message received       |
| `typing:start`     | Bidirectional   | User started typing        |
| `typing:stop`      | Bidirectional   | User stopped typing        |
| `message:read`     | Client → Server | Mark messages as read      |
| `message:react`    | Client → Server | React to a message         |
| `user:status`      | Server → Client | User online/offline status |

## Production Deployment

1. Build the project: `npm run build`
2. Set `NODE_ENV=production` in environment
3. Configure proper secrets (JWT, encryption keys)
4. Use a managed MongoDB instance (Atlas)
5. Use managed Redis (ElastiCache, Upstash)
6. Deploy behind a reverse proxy (nginx)
7. Enable HTTPS

## License

MIT
