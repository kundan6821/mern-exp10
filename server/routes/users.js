const express = require('express');
const User = require('../models/User');
const BlogPost = require('../models/BlogPost');
const SocialPost = require('../models/SocialPost');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/users/:id — public profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const [blogPosts, socialPosts] = await Promise.all([
      BlogPost.find({ author: user._id }).sort({ createdAt: -1 }),
      SocialPost.find({ author: user._id }).sort({ createdAt: -1 }),
    ]);

    res.json({ user, blogPosts, socialPosts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/users/me — update own profile
router.put('/me', auth, async (req, res) => {
  try {
    const { name, bio, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (name)   user.name   = name;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;
    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users/:id/follow — toggle follow
router.post('/:id/follow', auth, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: "Can't follow yourself" });

    const target = await User.findById(req.params.id);
    const me = await User.findById(req.user._id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const isFollowing = me.following.includes(target._id);
    if (isFollowing) {
      me.following.pull(target._id);
      target.followers.pull(me._id);
    } else {
      me.following.push(target._id);
      target.followers.push(me._id);
    }
    await Promise.all([me.save(), target.save()]);
    res.json({ following: !isFollowing, followersCount: target.followers.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
