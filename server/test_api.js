const mongoose = require('mongoose');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const user = await User.findOne({});
  if (!user) return console.error('No user found');
  
  console.log("Logged in user:", user.email);
  console.log("DB Raw Favorites:", user.favorites);
  
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  
  // Now hit the local running server endpoint exactly as CartoonGrid would
  try {
    const res = await fetch('http://localhost:5000/api/auth/favorites', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log("HTTP Response Status:", res.status);
    console.log("HTTP Response Data:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("HTTP Error:", err);
  }
  process.exit(0);
}).catch(console.error);
