const mongoose = require('mongoose');

// Polymorphic comment — works for both BlogPost and SocialPost
const commentSchema = new mongoose.Schema({
  author:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body:      { type: String, required: true, trim: true },
  postRef:   { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'postModel' },
  postModel: { type: String, required: true, enum: ['BlogPost', 'SocialPost'] },
}, { timestamps: true });

module.exports = mongoose.model('Comment', commentSchema);
