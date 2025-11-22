const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

class FinancialAgentService {
  
  // Analyze user's financial situation
  async analyzeFinancialSituation(userId) {
    try {
      // Get user data
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          profile: true,
          transactions: {
            where: {
              timestamp: {
                gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
              }
            },
            orderBy: { timestamp: 'desc' }
          },
          obligations: true,
          goals: { where: { status: 'active' } }
        }
      });

      if (!user) throw new Error('User not found');

      // Calculate financial metrics
      const analysis = this.calculateFinancialMetrics(user);
      
      // Detect risks
      const risks = this.detectRisks(analysis, user);
      
      // Generate recommendations
      const recommendations = this.generateRecommendations(analysis, risks, user);

      return {
        analysis,
        risks,
        recommendations,
        timestamp: new Date()
      };

    } catch (error) {
      console.error('Financial analysis error:', error);
      throw error;
    }
  }

  calculateFinancialMetrics(user) {
    const transactions = user.transactions || [];
    
    // Separate income and expenses
    const income = transactions.filter(t => t.direction === 'income');
    const expenses = transactions.filter(t => t.direction === 'expense');

    // Calculate totals
    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const netCashflow = totalIncome - totalExpenses;

    // Calculate daily averages
    const daysInPeriod = 30;
    const avgDailyIncome = totalIncome / daysInPeriod;
    const avgDailyExpenses = totalExpenses / daysInPeriod;

    // Calculate income volatility (standard deviation)
    const dailyIncomes = this.groupTransactionsByDay(income);
    const incomeVolatility = this.calculateVolatility(Object.values(dailyIncomes));

    // Calculate expense categories
    const expensesByCategory = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

    return {
      totalIncome,
      totalExpenses,
      netCashflow,
      avgDailyIncome,
      avgDailyExpenses,
      incomeVolatility,
      expensesByCategory,
      transactionCount: transactions.length,
      period: daysInPeriod
    };
  }

  detectRisks(analysis, user) {
    const risks = [];
    const obligations = user.obligations || [];

    // Risk 1: Negative cashflow
    if (analysis.netCashflow < 0) {
      risks.push({
        type: 'negative_cashflow',
        severity: 'high',
        title: 'Spending More Than Earning',
        description: `You've spent ₹${Math.abs(analysis.netCashflow).toFixed(0)} more than you earned this month.`,
        impact: 'immediate'
      });
    }

    // Risk 2: High income volatility
    if (analysis.incomeVolatility > analysis.avgDailyIncome * 0.5) {
      risks.push({
        type: 'income_volatility',
        severity: 'medium',
        title: 'Unpredictable Income',
        description: 'Your daily income varies significantly, making budgeting challenging.',
        impact: 'planning'
      });
    }

    // Risk 3: Upcoming obligations at risk
    const currentDate = new Date();
    const currentDay = currentDate.getDate();
    
    obligations.forEach(obligation => {
      const daysUntilDue = obligation.dueDay - currentDay;
      const adjustedDays = daysUntilDue < 0 ? daysUntilDue + 30 : daysUntilDue;
      
      if (adjustedDays <= 7 && analysis.netCashflow < obligation.amount) {
        risks.push({
          type: 'obligation_at_risk',
          severity: obligation.priority === 'high' ? 'high' : 'medium',
          title: `${obligation.type.charAt(0).toUpperCase() + obligation.type.slice(1)} Payment at Risk`,
          description: `₹${obligation.amount} ${obligation.type} due in ${adjustedDays} days, but current cashflow may not cover it.`,
          impact: 'immediate',
          dueAmount: obligation.amount,
          daysLeft: adjustedDays
        });
      }
    });

    // Risk 4: Low emergency buffer
    const emergencyBuffer = analysis.netCashflow;
    const weeklyExpenses = analysis.avgDailyExpenses * 7;
    
    if (emergencyBuffer < weeklyExpenses) {
      risks.push({
        type: 'low_emergency_buffer',
        severity: 'medium',
        title: 'Low Emergency Buffer',
        description: `Your current surplus can only cover ${Math.floor(emergencyBuffer / analysis.avgDailyExpenses)} days of expenses.`,
        impact: 'planning'
      });
    }

    return risks;
  }

  generateRecommendations(analysis, risks, user) {
    const recommendations = [];

    // Generate recommendations based on risks
    risks.forEach(risk => {
      switch (risk.type) {
        case 'negative_cashflow':
          recommendations.push({
            type: 'expense_reduction',
            priority: 'high',
            title: 'Cut Non-Essential Spending',
            actions: [
              'Track every expense for next 7 days',
              'Identify top 3 expense categories',
              'Reduce dining out by 50% this week'
            ],
            expectedImpact: `Save ₹${(analysis.totalExpenses * 0.2).toFixed(0)} per month`
          });
          break;

        case 'income_volatility':
          recommendations.push({
            type: 'income_stabilization',
            priority: 'medium',
            title: 'Stabilize Income Sources',
            actions: [
              'Work during peak hours (12-2 PM, 7-10 PM)',
              'Diversify across 2-3 platforms',
              'Set daily minimum earning target'
            ],
            expectedImpact: 'Reduce income swings by 30%'
          });
          break;

        case 'obligation_at_risk':
          recommendations.push({
            type: 'urgent_earning',
            priority: 'high',
            title: `Urgent: Earn ₹${risk.dueAmount} in ${risk.daysLeft} days`,
            actions: [
              `Work extra ${Math.ceil(risk.dueAmount / analysis.avgDailyIncome)} hours daily`,
              'Take advance from platform if available',
              'Consider borrowing from family/friends as backup'
            ],
            expectedImpact: `Cover ${risk.title.toLowerCase()}`
          });
          break;

        case 'low_emergency_buffer':
          recommendations.push({
            type: 'emergency_fund',
            priority: 'medium',
            title: 'Build Emergency Fund',
            actions: [
              'Save ₹50 daily from any source',
              'Put aside 10% of each day\'s earnings',
              'Use separate wallet/account for emergency money'
            ],
            expectedImpact: 'Build ₹1,500 emergency fund in 30 days'
          });
          break;
      }
    });

    // Add general recommendations if no major risks
    if (risks.length === 0 && analysis.netCashflow > 0) {
      recommendations.push({
        type: 'optimization',
        priority: 'low',
        title: 'Optimize Your Finances',
        actions: [
          'Set aside 20% of income for goals',
          'Track expenses weekly',
          'Explore additional income streams'
        ],
        expectedImpact: 'Accelerate financial goals'
      });
    }

    return recommendations;
  }

  // Helper function to group transactions by day
  groupTransactionsByDay(transactions) {
    return transactions.reduce((acc, transaction) => {
      const day = transaction.timestamp.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + transaction.amount;
      return acc;
    }, {});
  }

  // Helper function to calculate volatility (standard deviation)
  calculateVolatility(values) {
    if (values.length === 0) return 0;
    
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    
    return Math.sqrt(avgSquaredDiff);
  }

  // Generate AI-powered response for chat queries
  async generateChatResponse(userId, userMessage) {
    try {
      // Get recent financial analysis
      const analysis = await this.analyzeFinancialSituation(userId);
      
      // Simple rule-based responses for hackathon
      const message = userMessage.toLowerCase();
      
      if (message.includes('afford') || message.includes('buy')) {
        return this.generateAffordabilityResponse(userMessage, analysis);
      } else if (message.includes('save') || message.includes('budget')) {
        return this.generateSavingAdvice(analysis);
      } else if (message.includes('earn') || message.includes('income')) {
        return this.generateIncomeAdvice(analysis);
      } else {
        return this.generateGeneralAdvice(analysis);
      }

    } catch (error) {
      console.error('Chat response error:', error);
      return "I'm having trouble analyzing your finances right now. Please try again in a moment.";
    }
  }

  generateAffordabilityResponse(userMessage, analysis) {
    const surplus = analysis.netCashflow;
    const dailyBuffer = analysis.avgDailyIncome - analysis.avgDailyExpenses;

    if (surplus <= 0) {
      return "Based on your current spending, I'd recommend focusing on reducing expenses before making new purchases. Your expenses are currently higher than your income.";
    }

    // Extract amount if mentioned in message
    const amountMatch = userMessage.match(/₹?(\d+)/);
    if (amountMatch) {
      const amount = parseInt(amountMatch[1]);
      const daysToSave = Math.ceil(amount / dailyBuffer);
      
      if (amount <= surplus) {
        return `Yes, you can afford ₹${amount}! You have ₹${surplus.toFixed(0)} surplus this month.`;
      } else {
        return `You'd need to save for about ${daysToSave} days to afford ₹${amount}. Consider setting aside ₹${Math.ceil(amount / 7)} daily for a week.`;
      }
    }

    return `With your current surplus of ₹${surplus.toFixed(0)}, you can afford small purchases. For larger items, I can help you plan!`;
  }

  generateSavingAdvice(analysis) {
    const topExpenseCategory = Object.entries(analysis.expensesByCategory)
      .sort(([,a], [,b]) => b - a)[0];

    if (topExpenseCategory) {
      const [category, amount] = topExpenseCategory;
      return `Your biggest expense is ${category} (₹${amount.toFixed(0)}). Try reducing this by 20% to save ₹${(amount * 0.2).toFixed(0)} monthly.`;
    }

    return "Start by tracking all expenses for a week. Small daily savings of ₹50-100 can add up to ₹1,500-3,000 monthly!";
  }

  generateIncomeAdvice(analysis) {
    if (analysis.incomeVolatility > analysis.avgDailyIncome * 0.3) {
      return "Your income varies a lot day-to-day. Try working during peak hours (lunch and dinner times) and consider multiple platforms to stabilize earnings.";
    }

    return `Your average daily income is ₹${analysis.avgDailyIncome.toFixed(0)}. Working an extra hour during peak times could boost this by 15-20%.`;
  }

  generateGeneralAdvice(analysis) {
    if (analysis.netCashflow > 0) {
      return `You're doing well with ₹${analysis.netCashflow.toFixed(0)} surplus this month! Consider setting aside 20% for emergencies and 10% for your goals.`;
    } else {
      return "Focus on tracking expenses for the next week. Small changes in daily spending can make a big difference for gig workers like you.";
    }
  }
}

module.exports = new FinancialAgentService();