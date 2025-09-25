const express = require('express');
const router = express.Router();

// In-memory storage for polls
let polls = [];
let pollIdCounter = 1;

// Helper function to get poll results
const getPollResults = (poll) => {
  const totalVotes = Object.values(poll.answers).reduce((sum, votes) => sum + votes, 0);
  return Object.entries(poll.answers).map(([option, votes]) => ({
    option,
    votes,
    percentage: totalVotes > 0 ? (votes / totalVotes) * 100 : 0
  }));
};

// POST /polls → create a new poll
router.post('/polls', (req, res) => {
  const { question, options } = req.body;

  if (!question || !options || !Array.isArray(options) || options.length < 2) {
    return res.status(400).json({
      error: 'Question and at least 2 options are required'
    });
  }

  // Create new poll
  const newPoll = {
    id: pollIdCounter++,
    question,
    options,
    answers: {}, // Will store vote counts for each option
    isActive: true,
    createdAt: new Date()
  };

  // Initialize answer counts for each option
  options.forEach(option => {
    newPoll.answers[option] = 0;
  });

  // Deactivate any existing active polls
  polls.forEach(poll => {
    poll.isActive = false;
  });

  // Add new poll to storage
  polls.push(newPoll);

  // Emit Socket.io events
  const io = req.io;
  if (io) {
    // Emit new question event to all connected clients
    io.emit('new-question', {
      pollId: newPoll.id,
      question: newPoll.question,
      options: newPoll.options,
      isActive: newPoll.isActive
    });

    // Emit poll results update
    io.emit('poll-results', {
      pollId: newPoll.id,
      question: newPoll.question,
      totalVotes: 0,
      results: getPollResults(newPoll),
      isActive: newPoll.isActive
    });
  }

  res.status(201).json({
    message: 'Poll created successfully',
    poll: {
      id: newPoll.id,
      question: newPoll.question,
      options: newPoll.options,
      isActive: newPoll.isActive
    }
  });
});

// GET /polls/active → get current active poll
router.get('/polls/active', (req, res) => {
  const activePoll = polls.find(poll => poll.isActive);

  if (!activePoll) {
    return res.status(404).json({
      error: 'No active poll found'
    });
  }

  res.json({
    id: activePoll.id,
    question: activePoll.question,
    options: activePoll.options,
    isActive: activePoll.isActive
  });
});

// POST /polls/:pollId/answer → submit a student's answer
router.post('/polls/:pollId/answer', (req, res) => {
  const { pollId } = req.params;
  const { studentName, answer } = req.body;

  // Validate required fields
  if (!studentName || !answer) {
    return res.status(400).json({
      error: 'Student name and answer are required'
    });
  }

  // Find the poll
  const poll = polls.find(p => p.id === parseInt(pollId));

  if (!poll) {
    return res.status(404).json({
      error: 'Poll not found'
    });
  }

  if (!poll.isActive) {
    return res.status(400).json({
      error: 'Poll is not active'
    });
  }

  // Validate that the answer is a valid option
  if (!poll.options.includes(answer)) {
    return res.status(400).json({
      error: 'Invalid answer option'
    });
  }

  // Increment the vote count for this answer
  poll.answers[answer] = (poll.answers[answer] || 0) + 1;

  const totalVotes = Object.values(poll.answers).reduce((sum, votes) => sum + votes, 0);

  // Emit Socket.io events
  const io = req.io;
  if (io) {
    // Emit answer submission event
    io.emit('submit-answer', {
      pollId: poll.id,
      studentName,
      answer,
      totalVotes
    });

    // Emit updated poll results to all clients
    io.emit('poll-results', {
      pollId: poll.id,
      question: poll.question,
      totalVotes,
      results: getPollResults(poll),
      isActive: poll.isActive
    });
  }

  res.json({
    message: 'Answer submitted successfully',
    pollId: poll.id,
    studentName,
    answer,
    totalVotes
  });
});

// GET /polls/:pollId/results → get poll results
router.get('/polls/:pollId/results', (req, res) => {
  const { pollId } = req.params;

  // Find the poll
  const poll = polls.find(p => p.id === parseInt(pollId));

  if (!poll) {
    return res.status(404).json({
      error: 'Poll not found'
    });
  }

  // Calculate total votes
  const totalVotes = Object.values(poll.answers).reduce((sum, votes) => sum + votes, 0);

  // Format results with percentages
  const results = Object.entries(poll.answers).map(([option, votes]) => ({
    option,
    votes,
    percentage: totalVotes > 0 ? (votes / totalVotes) * 100 : 0
  }));

  res.json({
    pollId: poll.id,
    question: poll.question,
    totalVotes,
    results,
    isActive: poll.isActive
  });
});

module.exports = router;
