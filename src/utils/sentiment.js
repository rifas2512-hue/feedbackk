const positiveWords = new Set([
  'amazing', 'awesome', 'best', 'clear', 'excellent', 'good', 'great', 'helpful',
  'interesting', 'love', 'perfect', 'practical', 'satisfied', 'useful', 'wonderful',
]);

const negativeWords = new Set([
  'awful', 'bad', 'boring', 'confusing', 'disappointed', 'difficult', 'horrible',
  'improve', 'lacking', 'poor', 'slow', 'terrible', 'unclear', 'weak', 'worse',
]);

const analyzeSentiment = (text, rating) => {
  const words = String(text).toLowerCase().match(/[a-z]+/g) || [];
  const positiveCount = words.filter(word => positiveWords.has(word)).length;
  const negativeCount = words.filter(word => negativeWords.has(word)).length;
  const ratingSignal = Number(rating) >= 4 ? 1 : Number(rating) <= 2 ? -1 : 0;
  const score = positiveCount - negativeCount + ratingSignal;
  const sentiment = score > 0 ? 'Positive' : score < 0 ? 'Negative' : 'Neutral';
  const evidence = positiveCount + negativeCount + (ratingSignal ? 1 : 0);
  const confidence = Math.min(0.95, 0.55 + evidence * 0.08);

  return {
    sentiment,
    confidence: Number(confidence.toFixed(2)),
    summary: `Feedback was classified as ${sentiment.toLowerCase()} from its wording and ${rating}-star rating.`,
  };
};

module.exports = { analyzeSentiment };
