const mongoose = require('mongoose');
const User = require('./models/User');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const fs = require('fs');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const user = await User.findOne({});
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  
  try {
    const res = await fetch('http://localhost:5000/api/auth/favorites', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    fs.writeFileSync('test_api_clean.txt', `Is Array: ${Array.isArray(data)}\nData Length: ${data.length}\nFirst ID: ${data[0]?._id}\nFirst Title: ${data[0]?.title}\nStatus: ${res.status}`);
  } catch (err) {
    fs.writeFileSync('test_api_clean.txt', `HTTP Error: ${err.message}`);
  }
  process.exit(0);
}).catch(e => {
  fs.writeFileSync('test_api_clean.txt', `Crash: ${e.message}`);
  process.exit(1);
});
