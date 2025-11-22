const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');
const agentService = require('../services/agentService');

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Get financial analysis and recommendations
router.get('/analyze', async (req, res) => {
  try {
    const userId = req.user.id;
    
    const analysis = await agentService.analyzeFinancialSituation(userId);
    
    // Save the analysis as a plan
    await prisma.plan.create({
      data: {
        userId,
        payloadJson: analysis,
        status: 'active'
      }
    });

    res.json(analysis);

  } catch (error) {
    console.error('Financial analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze financial situation' });
  }
});

// Chat with AI agent
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Save user message
    await prisma.chatMessage.create({
      data: {
        userId,
        role: 'user',
        content: message
      }
    });

    // Generate AI response
    const response = await agentService.generateChatResponse(userId, message);

    // Save AI response
    await prisma.chatMessage.create({
      data: {
        userId,
        role: 'assistant',
        content: response
      }
    });

    res.json({
      message: response,
      timestamp: new Date()
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

// Get chat history
router.get('/chat/history', async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 50 } = req.query;

    const messages = await prisma.chatMessage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit)
    });

    res.json({
      messages: messages.reverse() // Reverse to show oldest first
    });

  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({ error: 'Failed to get chat history' });
  }
});

// Generate and send nudges
router.post('/generate-nudges', async (req, res) => {
  try {
    const userId = req.user.id;

    // Get financial analysis
    const analysis = await agentService.analyzeFinancialSituation(userId);
    
    const nudges = [];

    // Generate nudges based on risks
    analysis.risks.forEach(risk => {
      let nudgeTitle, nudgeBody;

      switch (risk.type) {
        case 'negative_cashflow':
          nudgeTitle = '💰 Spending Alert';
          nudgeBody = 'You\'ve spent more than earned this month. Check your biggest expenses and cut back where possible.';
          break;
        
        case 'obligation_at_risk':
          nudgeTitle = '⚠️ Payment Due Soon';
          nudgeBody = `Your ${risk.title.toLowerCase()} of ₹${risk.dueAmount} is due in ${risk.daysLeft} days. Consider working extra hours.`;
          break;
        
        case 'income_volatility':
          nudgeTitle = '📈 Stabilize Your Income';
          nudgeBody = 'Your daily earnings vary a lot. Try working during peak hours for more consistent income.';
          break;
        
        case 'low_emergency_buffer':
          nudgeTitle = '🛡️ Build Emergency Fund';
          nudgeBody = 'Start saving ₹50 daily. Small amounts add up to a safety net for tough days.';
          break;
      }

      if (nudgeTitle && nudgeBody) {
        nudges.push({
          userId,
          title: nudgeTitle,
          body: nudgeBody
        });
      }
    });

    // Add positive nudges if doing well
    if (analysis.risks.length === 0 && analysis.netCashflow > 0) {
      nudges.push({
        userId,
        title: '🎉 Great Job!',
        body: `You saved ₹${analysis.netCashflow.toFixed(0)} this month! Consider setting aside some for your goals.`
      });
    }

    // Save nudges to database
    if (nudges.length > 0) {
      await prisma.nudge.createMany({
        data: nudges
      });
    }

    res.json({
      message: `Generated ${nudges.length} nudges`,
      nudges
    });

  } catch (error) {
    console.error('Generate nudges error:', error);
    res.status(500).json({ error: 'Failed to generate nudges' });
  }
});

// Get user nudges
router.get('/nudges', async (req, res) => {
  try {
    const userId = req.user.id;
    const { status = 'unread' } = req.query;

    const nudges = await prisma.nudge.findMany({
      where: { 
        userId,
        status: status === 'all' ? undefined : status
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    res.json({ nudges });

  } catch (error) {
    console.error('Get nudges error:', error);
    res.status(500).json({ error: 'Failed to get nudges' });
  }
});

// Mark nudge as read
router.patch('/nudges/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const nudge = await prisma.nudge.updateMany({
      where: { 
        id,
        userId // Ensure user can only update their own nudges
      },
      data: { status: 'read' }
    });

    if (nudge.count === 0) {
      return res.status(404).json({ error: 'Nudge not found' });
    }

    res.json({ message: 'Nudge marked as read' });

  } catch (error) {
    console.error('Mark nudge read error:', error);
    res.status(500).json({ error: 'Failed to mark nudge as read' });
  }
});

module.exports = router;