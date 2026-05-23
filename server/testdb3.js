const mongoose = require('mongoose');
const User = require('./models/User');
const Cartoon = require('./models/Cartoon'); // Required so populate works
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const user = await User.findOne({});
  console.log('Original favorites:', user.favorites);

  user.favorites = user.favorites.filter(id => id && mongoose.Types.ObjectId.isValid(id.toString()));
  await user.populate('favorites');

  const validFavorites = user.favorites.filter(f => f != null);
  console.log('Resulting JSON array:', JSON.stringify(validFavorites, null, 2));

  process.exit(0);
}).catch(console.error);
