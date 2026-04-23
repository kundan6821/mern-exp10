const mongoose = require('mongoose');

const socialPostSchema = new mongoose.Schema({
  author:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caption:  { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  likes:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

module.exports = mongoose.model('SocialPost', socialPostSchema);
