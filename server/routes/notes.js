const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Note = require('../models/Note');
const Category = require('../models/Category');
const User = require('../models/User');
const Interaction = require('../models/Interaction');
const { auth, adminAuth } = require('../middleware/auth');
const { validateDescription, sanitizeDescription } = require('../utils/descriptionUtils');
const config = require('../../config');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = config.UPLOAD_PATH;
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.MAX_FILE_SIZE
  },
  fileFilter: (req, file, cb) => {
    // Allow PDF and text files
    const allowedTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and text files are allowed'), false);
    }
  }
});

// Get all notes with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      subject,
      semester,
      branch,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    console.log('📋 Notes API - Received params:', { subject, semester, branch, category, search });

    const query = { isActive: true, isApproved: true };

    // Apply filters
    if (subject) query.subject = subject;
    if (semester) query.semester = semester;
    if (branch) query.branch = branch;
    if (category) query.category = category;
    if (search) {
      query.$text = { $search: search };
    }

    console.log('🔍 MongoDB Query:', query);

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const notes = await Note.find(query)
      .populate('author', 'name email reputation badges')
      .populate('category', 'name description')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Note.countDocuments(query);

    res.json({
      notes,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get note by ID
router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id)
      .populate('author', 'name email reputation badges')
      .populate('category', 'name description')
      .populate('comments.user', 'name email');

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Increment view count
    note.views += 1;
    await note.save();

    // Record view interaction
    try {
      const viewInteraction = new Interaction({
        user: req.user?.userId || null,
        note: note._id,
        actionType: 'view'
      });
      await viewInteraction.save();
    } catch (interactionError) {
      // Ignore duplicate interaction errors
      console.log('View interaction already exists or user not logged in');
    }

    res.json(note);
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload new note
router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const {
      title,
      description,
      subject,
      semester,
      branch,
      tags,
      categoryId
    } = req.body;

    // Create or find category
    let category;
    if (categoryId) {
      category = await Category.findById(categoryId);
    } else {
      // Create new category if it doesn't exist
      category = await Category.findOneAndUpdate(
        { subject, semester, branch },
        { subject, semester, branch, name: `${subject} - ${semester}` },
        { upsert: true, new: true }
      );
    }

    // Parse tags
    const tagArray = tags ? tags.split(',').map(tag => tag.trim()) : [];

    const note = new Note({
      title,
      description,
      author: req.user.userId,
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      },
      category: category._id,
      subject,
      semester,
      branch,
      tags: tagArray
    });

    await note.save();

    // Update user's notes count
    await User.findByIdAndUpdate(req.user.userId, {
      $inc: { notesUploaded: 1 }
    });

    // Update category notes count
    await Category.findByIdAndUpdate(category._id, {
      $inc: { notesCount: 1 }
    });

    const populatedNote = await Note.findById(note._id)
      .populate('author', 'name email reputation badges')
      .populate('category', 'name description');

    res.status(201).json({
      message: 'Note uploaded successfully',
      note: populatedNote
    });
  } catch (error) {
    console.error('Upload note error:', error);
    res.status(500).json({ message: 'Server error during upload' });
  }
});

// Update note
router.put('/:id', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if user is the author or admin
    if (note.author.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this note' });
    }

    const { title, description, tags } = req.body;

    if (title) note.title = title;
    if (description) note.description = description;
    if (tags) {
      note.tags = tags.split(',').map(tag => tag.trim());
    }

    await note.save();

    const updatedNote = await Note.findById(note._id)
      .populate('author', 'name email reputation badges')
      .populate('category', 'name description');

    res.json({
      message: 'Note updated successfully',
      note: updatedNote
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ message: 'Server error during update' });
  }
});

// Delete note
router.delete('/:id', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if user is the author or admin
    if (note.author.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this note' });
    }

    // Delete file from filesystem
    try {
      fs.unlinkSync(note.file.path);
    } catch (fileError) {
      console.error('File deletion error:', fileError);
    }

    // Soft delete
    note.isActive = false;
    await note.save();

    // Update user's notes count
    await User.findByIdAndUpdate(note.author, {
      $inc: { notesUploaded: -1 }
    });

    // Update category notes count
    await Category.findByIdAndUpdate(note.category, {
      $inc: { notesCount: -1 }
    });

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ message: 'Server error during deletion' });
  }
});

// Upvote/Downvote note
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { action } = req.body; // 'upvote' or 'downvote'
    const noteId = req.params.id;

    if (!['upvote', 'downvote'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action' });
    }

    const note = await Note.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if user already voted
    const existingInteraction = await Interaction.findOne({
      user: req.user.userId,
      note: noteId,
      actionType: { $in: ['upvote', 'downvote'] }
    });

    if (existingInteraction) {
      // Remove existing vote
      await Interaction.findByIdAndDelete(existingInteraction._id);
      
      if (existingInteraction.actionType === 'upvote') {
        note.upvotes -= 1;
      }
    }

    // Add new vote
    const interaction = new Interaction({
      user: req.user.userId,
      note: noteId,
      actionType: action
    });

    await interaction.save();

    if (action === 'upvote') {
      note.upvotes += 1;
    }

    await note.save();

    res.json({
      message: `${action} successful`,
      upvotes: note.upvotes
    });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ message: 'Server error during voting' });
  }
});

// Add comment
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const noteId = req.params.id;

    const note = await Note.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const comment = {
      user: req.user.userId,
      text
    };

    note.comments.push(comment);
    await note.save();

    // Record comment interaction
    const interaction = new Interaction({
      user: req.user.userId,
      note: noteId,
      actionType: 'comment',
      comment: text
    });
    await interaction.save();

    const updatedNote = await Note.findById(noteId)
      .populate('comments.user', 'name email');

    res.json({
      message: 'Comment added successfully',
      comments: updatedNote.comments
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: 'Server error during comment addition' });
  }
});

// Download note
router.get('/:id/download', auth, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Increment download count
    note.downloads += 1;
    await note.save();

    // Update user's download count
    await User.findByIdAndUpdate(req.user.userId, {
      $inc: { notesDownloaded: 1 }
    });

    // Record download interaction
    const interaction = new Interaction({
      user: req.user.userId,
      note: note._id,
      actionType: 'download'
    });
    await interaction.save();

    // Send file
    res.download(note.file.path, note.file.originalName);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Server error during download' });
  }
});

// Report note
router.post('/:id/report', auth, async (req, res) => {
  try {
    const { reason, description } = req.body;
    const noteId = req.params.id;

    const note = await Note.findById(noteId);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Check if user already reported this note
    const alreadyReported = note.reportedBy.some(
      report => report.user.toString() === req.user.userId
    );

    if (alreadyReported) {
      return res.status(400).json({ message: 'You have already reported this note' });
    }

    // Validate description server-side (required)
    const descErr = validateDescription(description, { required: true, maxWords: 150, maxChars: 1500 });
    if (descErr) {
      return res.status(400).json({ message: 'Invalid description', errors: { description: descErr } });
    }

    note.reportedBy.push({
      user: req.user.userId,
      reason,
      description: sanitizeDescription(description)
    });

    await note.save();

    res.json({ message: 'Note reported successfully' });
  } catch (error) {
    console.error('Report error:', error);
    res.status(500).json({ message: 'Server error during reporting' });
  }
});

// Admin: Get reported notes
router.get('/admin/reported', auth, adminAuth, async (req, res) => {
  try {
    const notes = await Note.find({
      'reportedBy.0': { $exists: true },
      isActive: true
    })
      .populate('author', 'name email')
      .populate('reportedBy.user', 'name email')
      .sort({ 'reportedBy.reportedAt': -1 });

    res.json(notes);
  } catch (error) {
    console.error('Get reported notes error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin: Approve/Reject note
router.put('/:id/approve', auth, adminAuth, async (req, res) => {
  try {
    const { approved } = req.body;
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    note.isApproved = approved;
    if (approved) {
      note.reportedBy = [];
    } else {
      note.isActive = false;
    }

    await note.save();

    res.json({ message: `Note ${approved ? 'approved' : 'rejected'} successfully`, note });
  } catch (error) {
    console.error('Approve note error:', error);
    res.status(500).json({ message: 'Server error during approval' });
  }
});

module.exports = router;
