# FINCOACH-AI Development TODO

## MVP Implementation Plan

### Backend Files (Node.js/Express + PostgreSQL)
1. **package.json** - Backend dependencies (express, prisma, bcryptjs, jsonwebtoken, cors, dotenv)
2. **server.js** - Main Express server setup
3. **prisma/schema.prisma** - Database schema for all tables
4. **routes/auth.js** - Authentication routes (/auth/login, /auth/signup)
5. **routes/profile.js** - Profile and onboarding routes
6. **routes/transactions.js** - Transaction management routes
7. **routes/agent.js** - AI coaching agent routes
8. **middleware/auth.js** - JWT authentication middleware
9. **services/agentService.js** - AI coaching logic and analysis

### Frontend Files (React)
1. **src/App.js** - Main app component with routing
2. **src/components/Auth/Login.js** - Login/signup page
3. **src/components/Onboarding/WorkProfile.js** - "How do you earn?" page
4. **src/components/Onboarding/GoalsWorries.js** - "Your worries & goals" page
5. **src/components/Dashboard/Dashboard.js** - Main dashboard
6. **src/components/Transactions/TransactionManager.js** - Transaction entry and management
7. **src/components/Chat/ChatInterface.js** - AI chat for "Can I afford X?" queries
8. **src/components/Notifications/NotificationCenter.js** - Nudges and alerts
9. **src/services/api.js** - API service for backend communication
10. **src/utils/auth.js** - Authentication utilities

### Database Schema
- users, user_profile, income_sources, transactions, obligations, goals, plans, nudges, chat_messages tables

### Key Features
- JWT-based authentication
- Multi-step onboarding flow
- Transaction tracking (manual entry + CSV import)
- AI coaching agent with risk detection
- Real-time chat interface
- Proactive notifications system
- Local PostgreSQL database

### File Relationships
- Backend routes connect to Prisma ORM for database operations
- Frontend components use API service to communicate with backend
- Authentication middleware protects all routes
- Agent service analyzes data and generates personalized financial advice