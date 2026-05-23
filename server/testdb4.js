const mongoose = require('mongoose');
const User = require('./models/User');
const Cartoon = require('./models/Cartoon');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const user = await User.findOne({});
  
  // manually add something and save
  const c = await Cartoon.findOne({});
  user.favorites = [c._id];
  await user.save();

  // simulate GET /favorites
  const originalLen = user.favorites.length + 1; // force the mismatch
  
  await user.populate('favorites');
  const validFavorites = user.favorites.filter(f => f != null);
  
  try {
    if (originalLen !== validFavorites.length) {
      user.favorites = validFavorites;
      await user.save(); // Will this CRASH?!
    }
    console.log("SUCCESS!");
  } catch (e) {
    console.error("CRASHED:", e.message);
  }
  process.exit(0);
}).catch(console.error);
