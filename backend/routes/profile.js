const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticateToken);

// Update work profile
router.post('/work', async (req, res) => {
  try {
    const { occupation, incomeVariability, platforms } = req.body;
    const userId = req.user.id;

    // Upsert user profile
    const profile = await prisma.userProfile.upsert({
      where: { userId },
      update: {
        occupation,
        incomeVariability,
        platforms
      },
      create: {
        userId,
        occupation,
        incomeVariability,
        platforms
      }
    });

    // Create income sources based on platforms
    if (platforms && platforms.length > 0) {
      // Delete existing income sources
      await prisma.incomeSource.deleteMany({
        where: { userId }
      });

      // Create new income sources
      const incomeSources = platforms.map(platform => ({
        userId,
        type: 'gig',
        platform,
        payoutCycle: 'weekly' // Default for most gig platforms
      }));

      await prisma.incomeSource.createMany({
        data: incomeSources
      });
    }

    res.json({
      message: 'Work profile updated successfully',
      profile
    });

  } catch (error) {
    console.error('Work profile update error:', error);
    res.status(500).json({ error: 'Failed to update work profile' });
  }
});

// Update goals and worries
router.post('/goals', async (req, res) => {
  try {
    const { biggestWorry, worryAmount, worryDueDate, goals } = req.body;
    const userId = req.user.id;

    // Create obligation from biggest worry
    if (biggestWorry && worryAmount) {
      await prisma.obligation.create({
        data: {
          userId,
          type: biggestWorry.toLowerCase(),
          amount: parseFloat(worryAmount),
          dueDay: worryDueDate ? parseInt(worryDueDate) : 1,
          priority: 'high'
        }
      });
    }

    // Create goals
    if (goals && goals.length > 0) {
      const goalData = goals.map(goal => ({
        userId,
        goalType: goal.type || 'general',
        label: goal.label,
        targetAmount: goal.targetAmount ? parseFloat(goal.targetAmount) : null,
        targetDate: goal.targetDate ? new Date(goal.targetDate) : null
      }));

      await prisma.goal.createMany({
        data: goalData
      });
    }

    res.json({
      message: 'Goals and worries updated successfully'
    });

  } catch (error) {
    console.error('Goals update error:', error);
    res.status(500).json({ error: 'Failed to update goals and worries' });
  }
});

// Get user profile
router.get('/me', async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        incomeSources: true,
        obligations: true,
        goals: {
          where: { status: 'active' }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

// Check onboarding status
router.get('/onboarding-status', async (req, res) => {
  try {
    const userId = req.user.id;

    const profile = await prisma.userProfile.findUnique({
      where: { userId }
    });

    const hasObligations = await prisma.obligation.count({
      where: { userId }
    }) > 0;

    const hasGoals = await prisma.goal.count({
      where: { userId }
    }) > 0;

    const isComplete = profile && profile.occupation && hasObligations && hasGoals;

    res.json({
      isComplete,
      steps: {
        workProfile: !!profile?.occupation,
        goalsWorries: hasObligations && hasGoals
      }
    });

  } catch (error) {
    console.error('Onboarding status error:', error);
    res.status(500).json({ error: 'Failed to check onboarding status' });
  }
});

module.exports = router;