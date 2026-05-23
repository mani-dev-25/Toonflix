const mongoose = require('mongoose');

const cartoonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  genre: { type: String, required: true },
  thumbnailURL: { type: String, required: true },
  videoURL: { type: String }, // Optional for Series
  episodes: [{
    title: { type: String, required: true },
    videoURL: { type: String, required: true },
    duration: { type: Number }, // Optional
  }],
  ageRating: { type: String, default: 'All' }, // e.g., 'Kids', '13+', '18+'
  ratings: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  mood: { type: String, default: 'Happy' }, // Happy, Action, Comedy, Emotional
  type: { type: String, enum: ['Movie', 'Series'], default: 'Movie' },
}, { timestamps: true });

module.exports = mongoose.model('Cartoon', cartoonSchema);
