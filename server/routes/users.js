const express = require('express');
const User = require('../models/User');
const Note = require('../models/Note');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's notes
    const notes = await Note.find({ author: user._id, isActive: true })
      .select('title subject semester branch upvotes downloads createdAt')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        department: user.department,
        semester: user.semester,
        bio: user.bio,
        reputation: user.reputation,
        badges: user.badges,
        notesUploaded: user.notesUploaded,
        notesDownloaded: user.notesDownloaded,
        upvotesReceived: user.upvotesReceived,
        createdAt: user.createdAt
      },
      recentNotes: notes
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get leaderboard
router.get('/leaderboard/top-contributors', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const topContributors = await User.find({ isActive: true })
      .select('name email department semester reputation notesUploaded upvotesReceived badges')
      .sort({ reputation: -1, notesUploaded: -1 })
      .limit(parseInt(limit));

    res.json(topContributors);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's notes
router.get('/:id/notes', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.params.id;

    const notes = await Note.find({ author: userId, isActive: true })
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Note.countDocuments({ author: userId, isActive: true });

    res.json({
      notes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Get all users
router.get('/admin/all', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;

    const query = { isActive: true };
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Update user role
router.put('/admin/:id/role', auth, adminAuth, async (req, res) => {
  try {
    const { role } = req.body;
    const userId = req.params.id;

    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User role updated successfully',
      user
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Deactivate user
router.put('/admin/:id/deactivate', auth, adminAuth, async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Deactivate user's notes
    await Note.updateMany(
      { author: userId },
      { isActive: false }
    );

    res.json({
      message: 'User deactivated successfully',
      user
    });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    const stats = await Promise.all([
      Note.countDocuments({ author: userId, isActive: true }),
      Note.countDocuments({ author: userId, isActive: true }).then(count => 
        Note.aggregate([
          { $match: { author: userId, isActive: true } },
          { $group: { _id: null, totalUpvotes: { $sum: '$upvotes' } } }
        ]).then(result => result[0]?.totalUpvotes || 0)
      ),
      Note.countDocuments({ author: userId, isActive: true }).then(count =>
        Note.aggregate([
          { $match: { author: userId, isActive: true } },
          { $group: { _id: null, totalDownloads: { $sum: '$downloads' } } }
        ]).then(result => result[0]?.totalDownloads || 0)
      )
    ]);

    res.json({
      notesUploaded: stats[0],
      totalUpvotes: stats[1],
      totalDownloads: stats[2]
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
