const express = require('express');
const Cartoon = require('../models/Cartoon');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Admin Middleware (Simplified for demo)
const adminAuth = async (req, res, next) => {
  const user = await User.findById(req.user);
  if (user && user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied: Admins only' });
  }
};

// Get all cartoons (with optional filters: mood, ageRating, genre)
router.get('/', async (req, res) => {
  try {
    const { mood, ageRating, genre, search, type } = req.query;
    let query = {};
    
    if (mood) query.mood = mood;
    if (genre) query.genre = genre;
    if (ageRating) query.ageRating = ageRating; // Kids filter
    if (search) query.title = { $regex: search, $options: 'i' };
    if (type) query.type = type;

    const cartoons = await Cartoon.find(query).sort({ createdAt: -1 });
    res.json(cartoons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get trending cartoons
router.get('/trending', async (req, res) => {
  try {
    const cartoons = await Cartoon.find().sort({ views: -1, ratings: -1 }).limit(3);
    res.json(cartoons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single cartoon
router.get('/:id', async (req, res) => {
  try {
    const cartoon = await Cartoon.findById(req.params.id);
    if (!cartoon) return res.status(404).json({ message: 'Cartoon not found' });
    
    // Increment view count on fetch for simple trending stats
    cartoon.views += 1;
    await cartoon.save();
    
    res.json(cartoon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload/Add (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const newCartoon = new Cartoon(req.body);
    await newCartoon.save();
    res.status(201).json(newCartoon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add Episode to Series (Admin only)
router.post('/:id/episodes', auth, adminAuth, async (req, res) => {
  try {
    const cartoon = await Cartoon.findById(req.params.id);
    if (!cartoon) return res.status(404).json({ message: 'Series not found' });
    if (cartoon.type !== 'Series') return res.status(400).json({ message: 'Episodes can only be added to a Series' });
    
    cartoon.episodes.push(req.body);
    await cartoon.save();
    res.status(201).json(cartoon);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Continue Watching (Save progress)
router.post('/:id/progress', auth, async (req, res) => {
  try {
    const { progress } = req.body;
    const user = await User.findById(req.user);
    
    const watchItemIndex = user.watchHistory.findIndex(item => item.cartoon.toString() === req.params.id);
    
    if (watchItemIndex >= 0) {
      user.watchHistory[watchItemIndex].progress = progress;
      user.watchHistory[watchItemIndex].timestamp = Date.now();
    } else {
      user.watchHistory.push({ cartoon: req.params.id, progress });
    }
    
    await user.save();
    res.json({ message: 'Progress saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Like Video Tracking
router.post('/:id/like', auth, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const cartoon = await Cartoon.findById(req.params.id);
    if (!cartoon) return res.status(404).json({ message: 'Cartoon not found' });

    const User = require('../models/User');
    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.likedCartoons.indexOf(cartoon._id);
    if (index === -1) {
      user.likedCartoons.push(cartoon._id);
      cartoon.ratings += 1;
    } else {
      user.likedCartoons.splice(index, 1);
      // Ensure rating doesn't drop below 0 natively
      cartoon.ratings = Math.max(0, cartoon.ratings - 1);
    }
    
    await Promise.all([user.save(), cartoon.save()]);
    res.json({ message: index === -1 ? 'Liked video!' : 'Unliked video!', ratings: cartoon.ratings, likedCartoons: user.likedCartoons });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
