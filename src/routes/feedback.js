const express = require('express');
const { protect } = require('../middleware/auth');

const router = express.Router();

const feedback = [
  {
    id: 1,
    studentName: 'Ava Smith',
    course: 'Frontend Development',
    rating: 5,
    feedback: 'The course was very engaging and the live coding demos were practical.',
    sentiment: 'Positive',
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    studentName: 'Leo Martin',
    course: 'Backend APIs',
    rating: 3,
    feedback: 'I liked the content but would appreciate more examples for deployment troubleshooting.',
    sentiment: 'Neutral',
    createdAt: new Date().toISOString(),
  },
];

router.get('/', protect, async (req, res) => {
  res.json({ data: feedback });
});

router.get('/stats', protect, async (req, res) => {
  const total = feedback.length;
  const average = feedback.reduce((sum, item) => sum + item.rating, 0) / total;

  res.json({
    data: {
      total,
      averageRating: average,
      byStatus: { RESOLVED: total },
      byCategory: { 'Frontend Development': 1, 'Backend APIs': 1 },
    },
  });
});

router.post('/', protect, async (req, res) => {
  const { studentName, course, rating, feedback: text } = req.body || {};

  if (!studentName || !course || !text) {
    return res.status(400).json({ message: 'studentName, course, and feedback are required' });
  }

  const item = {
    id: Date.now(),
    studentName,
    course,
    rating: Number(rating) || 5,
    feedback: text,
    sentiment: Number(rating) >= 4 ? 'Positive' : 'Neutral',
    createdAt: new Date().toISOString(),
  };

  feedback.unshift(item);

  return res.status(201).json({ data: item });
});

module.exports = router;
