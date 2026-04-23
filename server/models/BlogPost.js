const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema({
  author:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true, trim: true },
  content: { type: String, required: true },
  tags:    [{ type: String, lowercase: true, trim: true }],
  coverImage: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('BlogPost', blogPostSchema);
