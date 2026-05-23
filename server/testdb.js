const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("Connected to DB");
    const users = await User.find({});
    console.log(`Found ${users.length} users`);
    
    users.forEach(u => {
      console.log('User:', u.email, '| RAW Favorites Array length:', u.favorites.length);
      console.log('RAW Favorites Array:', u.favorites);
    });

    const populatedUsers = await User.find({}).populate('favorites');
    populatedUsers.forEach(u => {
      console.log('User:', u.email, '| POPULATED Favorites Array length:', u.favorites.length);
      const isNullArray = u.favorites.every(f => f === null);
      console.log('POPULATED Is all null?', isNullArray);
    });

    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
