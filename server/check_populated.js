const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const user = await User.findOne({});
  if (!user) return console.log("No user");
  
  // ensure we have at least one ID to test
  console.log("Original favorites:", user.favorites);
  
  user.favorites = user.favorites.filter(id => id && mongoose.Types.ObjectId.isValid(id.toString()));
  await user.populate('favorites');
  
  console.log("Populated favorites:", user.favorites);

  const validFavorites = user.favorites.filter(f => f != null);
  console.log("Valid populated:", validFavorites);
  
  process.exit(0);
}).catch(console.error);
