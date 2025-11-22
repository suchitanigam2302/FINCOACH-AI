# FINCOACH AI 🤖💰

**Autonomous Financial Coaching Agent for Gig Workers**

FINCOACH AI is an intelligent financial coaching platform specifically designed for gig workers and informal employees who face irregular income and unpredictable expenses. Unlike traditional budgeting apps that assume fixed salaries, FINCOACH AI adapts to the weekly ups and downs of gig work, providing proactive, personalized coaching.

## 🎯 Problem Statement

Gig workers and informal employees struggle with:
- **Irregular Income**: Daily earnings vary significantly
- **Unpredictable Expenses**: No fixed monthly budget works
- **Lack of Financial Guidance**: Generic advice doesn't fit their lifestyle
- **Risk Management**: Missing rent/EMI due to cashflow issues
- **Planning Difficulties**: Hard to save or set financial goals

## 💡 Solution

FINCOACH AI provides:
- **Real-time Transaction Tracking**: Manual entry + CSV import
- **AI-Powered Analysis**: Understands cashflow volatility patterns
- **Risk Detection**: Predicts shortfalls and payment risks
- **Personalized Action Plans**: 3-step rescue/boost plans
- **Proactive Coaching**: In-app nudges and chat-based advice
- **Local Language Support**: Simple, conversational guidance

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn-ui
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: PostgreSQL (local)
- **Authentication**: JWT tokens
- **AI Agent**: Rule-based analysis + LLM integration ready

### Database Schema
```sql
-- Core tables for comprehensive financial tracking
users, user_profile, income_sources, transactions, 
obligations, goals, plans, nudges, chat_messages
```

## 🚀 Features

### 1. **Smart Authentication**
- Phone OTP or Email login
- JWT-based secure sessions
- Demo mode for testing

### 2. **Intelligent Onboarding**
- Work profile setup (occupation, platforms, income variability)
- Goals and worries identification
- Personalized risk assessment

### 3. **Transaction Management**
- Manual transaction entry
- CSV bulk import
- Categorized income/expense tracking
- Real-time financial summaries

### 4. **AI Financial Coach**
- Cashflow volatility analysis
- Risk detection (rent at risk, negative cashflow)
- Personalized 3-step action plans
- Expected impact predictions

### 5. **Interactive Chat Interface**
- "Can I afford X?" queries
- Real-time financial advice
- Quick question templates
- Conversation history

### 6. **Proactive Notifications**
- Payment due alerts
- Spending pattern warnings
- Income optimization tips
- Emergency fund reminders

### 7. **Comprehensive Dashboard**
- Financial overview (income, expenses, net amount)
- Risk alerts with severity levels
- AI recommendations with priority
- Recent insights and nudges

## 📱 User Journey

### Phase 1: Onboarding
1. **Login/Signup** - Phone OTP or email
2. **Work Profile** - Occupation, platforms, income variability
3. **Goals & Worries** - Financial priorities and concerns

### Phase 2: Daily Usage
1. **Add Transactions** - Manual or CSV upload
2. **Get AI Analysis** - Automated risk detection
3. **Receive Nudges** - Proactive coaching alerts
4. **Chat with AI** - Ask financial questions

### Phase 3: Financial Growth
1. **Follow Action Plans** - 3-step recommendations
2. **Track Progress** - Goal achievement monitoring
3. **Optimize Earnings** - Income stabilization tips

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- pnpm package manager

### Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your database credentials

# Setup database
npx prisma generate
npx prisma db push

# Start server
npm run dev
```

### Frontend Setup
```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev
```

### Database Configuration
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/fincoach"
JWT_SECRET="your-super-secret-jwt-key"
PORT=5000
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - User login
- `POST /api/auth/send-otp` - Send OTP for phone login

### Profile Management
- `POST /api/profile/work` - Update work profile
- `POST /api/profile/goals` - Set goals and worries
- `GET /api/profile/me` - Get user profile
- `GET /api/profile/onboarding-status` - Check onboarding completion

### Transactions
- `POST /api/transactions/add` - Add manual transaction
- `GET /api/transactions/list` - Get transaction history
- `POST /api/transactions/upload-csv` - Bulk import via CSV
- `GET /api/transactions/summary` - Financial summary

### AI Agent
- `GET /api/agent/analyze` - Get financial analysis
- `POST /api/agent/chat` - Chat with AI coach
- `GET /api/agent/chat/history` - Chat history
- `POST /api/agent/generate-nudges` - Generate proactive nudges
- `GET /api/agent/nudges` - Get user nudges

## 🤖 AI Agent Logic

### Financial Analysis
1. **Income Volatility Calculation** - Standard deviation of daily earnings
2. **Risk Detection** - Negative cashflow, payment due alerts
3. **Recommendation Engine** - Personalized 3-step action plans
4. **Chat Response System** - Rule-based + LLM integration ready

### Risk Categories
- **High**: Negative cashflow, rent/EMI at risk
- **Medium**: Income volatility, low emergency buffer
- **Low**: Optimization opportunities

### Recommendation Types
- **Expense Reduction** - Cut non-essential spending
- **Income Stabilization** - Work during peak hours
- **Urgent Earning** - Meet upcoming payment deadlines
- **Emergency Fund** - Build financial safety net

## 📊 Demo Data

For testing, use:
- **Phone**: Any 10-digit number
- **OTP**: 1234
- **Sample Transactions**: Use CSV upload with provided template

## 🔮 Future Enhancements

1. **Advanced AI Integration** - OpenAI GPT integration for natural conversations
2. **Bank API Integration** - Automatic transaction sync
3. **Multi-language Support** - Hindi, regional languages
4. **Platform Integration** - Direct Swiggy, Zomato, Uber APIs
5. **Predictive Analytics** - ML models for income forecasting
6. **Social Features** - Community tips, peer comparisons
7. **Investment Advice** - Micro-investment recommendations
8. **Credit Score Integration** - Financial health monitoring

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

Built for the hackathon by the FINCOACH AI team.

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Email: support@fincoach-ai.com

---

**FINCOACH AI** - Empowering gig workers with intelligent financial coaching 🚀