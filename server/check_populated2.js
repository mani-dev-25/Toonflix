const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const users = await User.find({});
  for (const u of users) {
    console.log('User:', u.email, 'Favorites:', u.favorites);
    try {
      await u.populate('favorites');
      console.log('Success populate:', u.favorites.length);
    } catch (e) {
      console.error("Populate error:", e.message);
    }
  }
  process.exit(0);
}).catch(console.error);
