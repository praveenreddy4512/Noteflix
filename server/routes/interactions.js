const express = require('express');
const Interaction = require('../models/Interaction');
const Note = require('../models/Note');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Create an interaction (user action: upvote/comment/download/view)
router.post('/', auth, async (req, res) => {
  try {
    const { noteId, actionType, comment } = req.body;

    if (!noteId || !actionType) {
      return res.status(400).json({ message: 'noteId and actionType are required' });
    }

    // Prevent duplicate upvotes handled by unique partial index on schema
    const interaction = new Interaction({
      user: req.user.userId,
      note: noteId,
      actionType,
      comment,
      metadata: { timestamp: req.body.timestamp || Date.now() }
    });

    await interaction.save();

    // Optionally update note counters
    if (actionType === 'upvote') {
      await Note.findByIdAndUpdate(noteId, { $inc: { upvotes: 1 } });
    } else if (actionType === 'download') {
      await Note.findByIdAndUpdate(noteId, { $inc: { downloads: 1 } });
    } else if (actionType === 'view') {
      await Note.findByIdAndUpdate(noteId, { $inc: { views: 1 } });
    }

    res.status(201).json(interaction);
  } catch (error) {
    console.error('Create interaction error:', error);
    // handle duplicate upvote / unique index error
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate interaction (e.g., already upvoted)' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's interactions
router.get('/user/:userId', auth, async (req, res) => {
  try {
    const { actionType, page = 1, limit = 20 } = req.query;
    const userId = req.params.userId;

    // Check if user is accessing their own data or is admin
    if (userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const query = { user: userId };
    if (actionType) query.actionType = actionType;

    const interactions = await Interaction.find(query)
      .populate('note', 'title subject semester branch upvotes downloads')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Interaction.countDocuments(query);

    res.json({
      interactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user interactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get note interactions
router.get('/note/:noteId', async (req, res) => {
  try {
    const { actionType, page = 1, limit = 20 } = req.query;
    const noteId = req.params.noteId;

    const query = { note: noteId };
    if (actionType) query.actionType = actionType;

    const interactions = await Interaction.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Interaction.countDocuments(query);

    res.json({
      interactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get note interactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get interaction statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Promise.all([
      Interaction.countDocuments({ actionType: 'upvote' }),
      Interaction.countDocuments({ actionType: 'download' }),
      Interaction.countDocuments({ actionType: 'view' }),
      Interaction.countDocuments({ actionType: 'comment' })
    ]);

    res.json({
      totalUpvotes: stats[0],
      totalDownloads: stats[1],
      totalViews: stats[2],
      totalComments: stats[3]
    });
  } catch (error) {
    console.error('Get interaction stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's interaction summary
router.get('/user/:userId/summary', auth, async (req, res) => {
  try {
    const userId = req.params.userId;

    // Check if user is accessing their own data or is admin
    if (userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const summary = await Interaction.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$actionType',
          count: { $sum: 1 }
        }
      }
    ]);

    const result = {
      upvotes: 0,
      downloads: 0,
      views: 0,
      comments: 0
    };

    summary.forEach(item => {
      result[item._id] = item.count;
    });

    res.json(result);
  } catch (error) {
    console.error('Get user interaction summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get most active users
router.get('/stats/most-active', async (req, res) => {
  try {
    const { limit = 10, actionType } = req.query;

    const matchStage = {};
    if (actionType) matchStage.actionType = actionType;

    const mostActive = await Interaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$user',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: '$user._id',
          name: '$user.name',
          email: '$user.email',
          department: '$user.department',
          semester: '$user.semester',
          reputation: '$user.reputation',
          interactionCount: '$count'
        }
      }
    ]);

    res.json(mostActive);
  } catch (error) {
    console.error('Get most active users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get most popular notes
router.get('/stats/most-popular', async (req, res) => {
  try {
    const { limit = 10, actionType } = req.query;

    const matchStage = {};
    if (actionType) matchStage.actionType = actionType;

    const mostPopular = await Interaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$note',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'notes',
          localField: '_id',
          foreignField: '_id',
          as: 'note'
        }
      },
      { $unwind: '$note' },
      {
        $lookup: {
          from: 'users',
          localField: 'note.author',
          foreignField: '_id',
          as: 'author'
        }
      },
      { $unwind: '$author' },
      {
        $project: {
          _id: '$note._id',
          title: '$note.title',
          subject: '$note.subject',
          semester: '$note.semester',
          branch: '$note.branch',
          upvotes: '$note.upvotes',
          downloads: '$note.downloads',
          views: '$note.views',
          author: {
            _id: '$author._id',
            name: '$author.name',
            email: '$author.email'
          },
          interactionCount: '$count'
        }
      }
    ]);

    res.json(mostPopular);
  } catch (error) {
    console.error('Get most popular notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Get all interactions
router.get('/admin/all', auth, adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 50, actionType, userId, noteId } = req.query;

    const query = {};
    if (actionType) query.actionType = actionType;
    if (userId) query.user = userId;
    if (noteId) query.note = noteId;

    const interactions = await Interaction.find(query)
      .populate('user', 'name email')
      .populate('note', 'title subject')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Interaction.countDocuments(query);

    res.json({
      interactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all interactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Delete interaction
router.delete('/admin/:id', auth, adminAuth, async (req, res) => {
  try {
    const interaction = await Interaction.findByIdAndDelete(req.params.id);
    
    if (!interaction) {
      return res.status(404).json({ message: 'Interaction not found' });
    }

    res.json({ message: 'Interaction deleted successfully' });
  } catch (error) {
    console.error('Delete interaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Create interaction on behalf of a user
router.post('/admin', auth, adminAuth, async (req, res) => {
  try {
    const { noteId, userId, actionType, comment, timestamp } = req.body;

    if (!noteId || !userId || !actionType) {
      return res.status(400).json({ message: 'noteId, userId and actionType are required' });
    }

    const interaction = new Interaction({
      user: userId,
      note: noteId,
      actionType,
      comment,
      metadata: { timestamp: timestamp || Date.now() }
    });

    await interaction.save();

    // Optionally update note counters same as above
    if (actionType === 'upvote') {
      await Note.findByIdAndUpdate(noteId, { $inc: { upvotes: 1 } });
    } else if (actionType === 'download') {
      await Note.findByIdAndUpdate(noteId, { $inc: { downloads: 1 } });
    } else if (actionType === 'view') {
      await Note.findByIdAndUpdate(noteId, { $inc: { views: 1 } });
    }

    res.status(201).json(interaction);
  } catch (error) {
    console.error('Admin create interaction error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate interaction (e.g., already upvoted)' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
