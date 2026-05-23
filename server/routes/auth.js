const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const sendEmail = require('../utils/sendEmail');
const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const newUser = new User({ name, email, password: hashedPassword, otp, otpExpiry });
    await newUser.save();

    const message = `Your ToonFlix verification code is: ${otp}\n\nIt expires in 10 minutes.`;
    
    try {
      await sendEmail({
        email: newUser.email,
        subject: 'ToonFlix OTP Verification',
        message
      });
    } catch (emailError) {
      console.error("Failed to send OTP email:", emailError);
      // Even if email fails, we register them but they might need to request OTP again
      // We can also let the frontend know, but mostly we just log it.
    }

    res.status(201).json({ message: 'Registration successful! Please check your email for the OTP.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email address to log in.', notVerified: true });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (user.isVerified) return res.status(400).json({ message: 'User already verified' });
    if (user.otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });
    if (user.otpExpiry < new Date()) return res.status(400).json({ message: 'OTP has expired' });
    
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Resend OTP
router.post('/resend-otp', async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'User already verified' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    const message = `Your new ToonFlix verification code is: ${otp}\n\nIt expires in 10 minutes.`;
    try {
      await sendEmail({
        email: user.email,
        subject: 'ToonFlix OTP Verification',
        message
      });
    } catch (emailError) {
      console.error("Failed to resend OTP email:", emailError);
      return res.status(500).json({ error: 'Failed to send OTP email. Please try again later.' });
    }

    res.json({ message: 'OTP resent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get User Profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reward System: Add coins
router.post('/reward', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user);
    user.coins += 10; // earn 10 coins per completely watched episode
    await user.save();
    res.json({ coins: user.coins });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Demo Route: Make current user admin
router.post('/make-admin', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user);
    user.role = 'admin';
    await user.save();
    res.json({ message: 'Success! You are now an Admin. Please login again to refresh privileges.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle Favorite (Save to My List)
router.post('/favorites', auth, async (req, res) => {
  try {
    const { cartoonId } = req.body;
    
    // Ensure we have a valid ID before trying to push to avoid DB corruption
    const mongoose = require('mongoose');
    if (!cartoonId || !mongoose.Types.ObjectId.isValid(cartoonId)) {
      return res.status(400).json({ message: 'Invalid or missing cartoon ID' });
    }

    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.favorites.findIndex(fav => fav.toString() === cartoonId);
    if (index === -1) {
      user.favorites.push(cartoonId);
    } else {
      user.favorites.splice(index, 1);
    }
    await user.save();
    res.json({ favorites: user.favorites });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get My List (Populated Favorites)
router.get('/favorites', auth, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Clean up any corrupted IDs in the array first to prevent populate from crashing
    const originalLen = user.favorites.length;
    user.favorites = user.favorites.filter(id => id && mongoose.Types.ObjectId.isValid(id.toString()));
    
    await user.populate('favorites');
    
    // Filter out nulls in case a cartoon was permanently deleted
    const validFavorites = user.favorites.filter(f => f != null);
    
    // Save the cleaned array back to the DB to permanently fix the user record
    if (originalLen !== validFavorites.length) {
      user.favorites = validFavorites;
      await user.save();
    }
    
    res.json(validFavorites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Liked Videos (Populated Likes)
router.get('/likes', auth, async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const user = await User.findById(req.user);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const originalLen = user.likedCartoons.length;
    user.likedCartoons = user.likedCartoons.filter(id => id && mongoose.Types.ObjectId.isValid(id.toString()));
    
    await user.populate('likedCartoons');
    const validLikes = user.likedCartoons.filter(f => f != null);
    
    if (originalLen !== validLikes.length) {
      user.likedCartoons = validLikes;
      await user.save();
    }
    
    res.json(validLikes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
