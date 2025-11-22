const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Mock OTP verification for hackathon
const verifyOTP = (phone, otp) => {
  // For demo: accept any 4-digit OTP
  return otp && otp.length === 4;
};

// Signup endpoint
router.post('/signup', async (req, res) => {
  try {
    const { phone, email, name, otp } = req.body;

    // Validate input
    if (!phone && !email) {
      return res.status(400).json({ error: 'Phone or email is required' });
    }

    // For phone signup, verify OTP
    if (phone && !verifyOTP(phone, otp)) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: phone || undefined },
          { email: email || undefined }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this phone/email' });
    }

    // Create new user
    const user = await prisma.user.create({
      data: {
        phone,
        email,
        name
      },
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        createdAt: true
      }
    });

    // Generate JWT token
    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User created successfully',
      user,
      token
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { phone, email, otp, password } = req.body;

    // Validate input
    if (!phone && !email) {
      return res.status(400).json({ error: 'Phone or email is required' });
    }

    // Find user
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: phone || undefined },
          { email: email || undefined }
        ]
      },
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // For phone login, verify OTP
    if (phone && !verifyOTP(phone, otp)) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      user,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Send OTP endpoint (mock for hackathon)
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Mock OTP sending - in production, integrate with SMS service
    console.log(`📱 Mock OTP for ${phone}: 1234`);

    res.json({
      message: 'OTP sent successfully',
      // For demo purposes, return the OTP
      otp: '1234'
    });

  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

module.exports = router;