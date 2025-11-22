const express = require('express');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Configure multer for CSV uploads
const upload = multer({ dest: 'uploads/' });

// All routes require authentication
router.use(authenticateToken);

// Add manual transaction
router.post('/add', async (req, res) => {
  try {
    const { amount, direction, category, description } = req.body;
    const userId = req.user.id;

    if (!amount || !direction) {
      return res.status(400).json({ error: 'Amount and direction are required' });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId,
        amount: parseFloat(amount),
        direction,
        category: category || 'other',
        description: description || '',
        source: 'manual'
      }
    });

    res.status(201).json({
      message: 'Transaction added successfully',
      transaction
    });

  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({ error: 'Failed to add transaction' });
  }
});

// Get user transactions
router.get('/list', async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, direction, category } = req.query;

    const where = { userId };
    if (direction) where.direction = direction;
    if (category) where.category = category;

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      skip: (page - 1) * limit,
      take: parseInt(limit)
    });

    const total = await prisma.transaction.count({ where });

    res.json({
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
});

// Upload CSV transactions
router.post('/upload-csv', upload.single('csvFile'), async (req, res) => {
  try {
    const userId = req.user.id;
    
    if (!req.file) {
      return res.status(400).json({ error: 'CSV file is required' });
    }

    const transactions = [];
    const errors = [];

    // Parse CSV file
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        try {
          // Expected CSV format: date, amount, direction, category, description
          const transaction = {
            userId,
            timestamp: new Date(row.date || row.Date),
            amount: parseFloat(row.amount || row.Amount),
            direction: (row.direction || row.Direction || '').toLowerCase(),
            category: row.category || row.Category || 'other',
            description: row.description || row.Description || '',
            source: 'csv'
          };

          // Validate required fields
          if (isNaN(transaction.amount) || !['income', 'expense'].includes(transaction.direction)) {
            errors.push(`Invalid row: ${JSON.stringify(row)}`);
          } else {
            transactions.push(transaction);
          }
        } catch (error) {
          errors.push(`Error parsing row: ${JSON.stringify(row)}`);
        }
      })
      .on('end', async () => {
        try {
          // Clean up uploaded file
          fs.unlinkSync(req.file.path);

          if (transactions.length === 0) {
            return res.status(400).json({ 
              error: 'No valid transactions found in CSV',
              errors 
            });
          }

          // Bulk insert transactions
          await prisma.transaction.createMany({
            data: transactions,
            skipDuplicates: true
          });

          res.json({
            message: `Successfully imported ${transactions.length} transactions`,
            imported: transactions.length,
            errors: errors.length > 0 ? errors : undefined
          });

        } catch (dbError) {
          console.error('Database error during CSV import:', dbError);
          res.status(500).json({ error: 'Failed to save transactions to database' });
        }
      })
      .on('error', (error) => {
        console.error('CSV parsing error:', error);
        fs.unlinkSync(req.file.path);
        res.status(400).json({ error: 'Failed to parse CSV file' });
      });

  } catch (error) {
    console.error('CSV upload error:', error);
    res.status(500).json({ error: 'Failed to process CSV upload' });
  }
});

// Get transaction summary
router.get('/summary', async (req, res) => {
  try {
    const userId = req.user.id;
    const { period = '30' } = req.query; // days

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        timestamp: {
          gte: startDate
        }
      }
    });

    const summary = transactions.reduce((acc, transaction) => {
      if (transaction.direction === 'income') {
        acc.totalIncome += transaction.amount;
        acc.incomeCount++;
      } else {
        acc.totalExpenses += transaction.amount;
        acc.expenseCount++;
      }
      return acc;
    }, {
      totalIncome: 0,
      totalExpenses: 0,
      incomeCount: 0,
      expenseCount: 0
    });

    summary.netAmount = summary.totalIncome - summary.totalExpenses;
    summary.period = parseInt(period);

    res.json(summary);

  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ error: 'Failed to get transaction summary' });
  }
});

module.exports = router;