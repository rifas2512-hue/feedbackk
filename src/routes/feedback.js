const express = require('express');
const { protect } = require('../middleware/auth');
const Feedback = require('../models/Feedback');
const { analyzeSentiment } = require('../utils/sentiment');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const items = await Feedback.findAll({ order: [['createdAt', 'DESC']] });
  res.json({ data: items });
});

router.get('/stats', protect, async (req, res) => {
  const items = await Feedback.findAll({ attributes: ['rating', 'course', 'studentName', 'sentiment'] });
  const total = items.length;
  const average = total ? items.reduce((sum, item) => sum + item.rating, 0) / total : 0;
  const sentimentCounts = items.reduce((counts, item) => {
    const sentiment = item.sentiment || 'Neutral';
    counts[sentiment] = (counts[sentiment] || 0) + 1;
    return counts;
  }, { Positive: 0, Neutral: 0, Negative: 0 });
  const byCategory = items.reduce((categories, item) => {
    categories[item.course] = (categories[item.course] || 0) + 1;
    return categories;
  }, {});

  res.json({
    data: {
      total,
      averageRating: average,
      sentimentCounts,
      analyzed: total,
      byCategory,
      activeStudents: new Set(items.map(item => item.studentName)).size,
    },
  });
});

router.post('/', protect, async (req, res) => {
  const { studentName, course, rating, feedback: text } = req.body || {};

  if (!studentName || !course || !text || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    return res.status(400).json({ message: 'studentName, course, and feedback are required' });
  }

  const analysis = analyzeSentiment(text, rating);
  const item = await Feedback.create({
    studentName,
    course,
    rating: Number(rating),
    feedback: text,
    ...analysis,
  });

  return res.status(201).json({ data: item });
});

router.get('/:id', protect, async (req, res) => {
  const item = await Feedback.findByPk(req.params.id);
  if (!item) return res.status(404).json({ message: 'Feedback not found' });
  return res.json({ data: item });
});

router.delete('/:id', protect, async (req, res) => {
  const deleted = await Feedback.destroy({ where: { id: req.params.id } });
  if (!deleted) return res.status(404).json({ message: 'Feedback not found' });
  return res.json({ message: 'Feedback deleted successfully' });
});

module.exports = router;
