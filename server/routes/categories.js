const express = require('express');
const Category = require('../models/Category');
const Note = require('../models/Note');
const { auth, adminAuth } = require('../middleware/auth');
const { validateDescription, sanitizeDescription } = require('../utils/descriptionUtils');

const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const { subject, semester, branch } = req.query;

    const query = { isActive: true };
    if (subject) query.subject = subject;
    if (semester) query.semester = semester;
    if (branch) query.branch = branch;

    const categories = await Category.find(query)
      .sort({ notesCount: -1, name: 1 });

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Get notes in this category
    const notes = await Note.find({ 
      category: category._id, 
      isActive: true, 
      isApproved: true 
    })
      .populate('author', 'name email reputation')
      .sort({ upvotes: -1, createdAt: -1 })
      .limit(20);

    res.json({
      category,
      notes
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new category (Admin only)
router.post('/', auth, adminAuth, async (req, res) => {
  try {
    const { name, description, subject, semester, branch, categoryId } = req.body;

    // Validate required categoryId
    if (!categoryId) {
      return res.status(400).json({
        message: 'Category ID is required',
        errors: {
          categoryId: 'Category ID is required'
        }
      });
    }

    // Validate categoryId format
    const idPattern = /^[a-z]{2,6}-\d{1,4}$/;
    if (!idPattern.test(categoryId)) {
      return res.status(400).json({ 
        message: 'Invalid category ID format',
        errors: {
          categoryId: 'Category ID must be like "cse-100" (lowercase letters, hyphen, digits)'
        }
      });
    }

    // Check if category ID already exists
    const existingId = await Category.findOne({ categoryId });
    if (existingId) {
      return res.status(400).json({ 
        message: 'Category ID already exists',
        errors: {
          categoryId: 'This category ID is already taken'
        }
      });
    }

    // Validate description (optional) and sanitize
    if (description && description.trim()) {
      const descErr = validateDescription(description, { required: false, maxWords: 150, maxChars: 1500 });
      if (descErr) {
        return res.status(400).json({ message: 'Invalid description', errors: { description: descErr } });
      }
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({
      subject,
      semester,
      branch
    });

    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = new Category({
      categoryId,
      name,
      description: sanitizeDescription(description || ''),
      subject,
      semester,
      branch
    });

    await category.save();

    res.status(201).json({
      message: 'Category created successfully',
      category
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Server error during category creation' });
  }
});

// Update category (Admin only)
router.put('/:id', auth, adminAuth, async (req, res) => {
  try {
    const { name, description } = req.body;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Server error during category update' });
  }
});

// Delete category (Admin only)
router.delete('/:id', auth, adminAuth, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if category has notes
    const notesCount = await Note.countDocuments({ category: category._id });
    if (notesCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category with existing notes' 
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error during category deletion' });
  }
});

// Get subjects list
router.get('/data/subjects', async (req, res) => {
  try {
    const subjects = await Category.distinct('subject', { isActive: true });
    res.json(subjects.sort());
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get semesters list
router.get('/data/semesters', async (req, res) => {
  try {
    const semesters = await Category.distinct('semester', { isActive: true });
    res.json(semesters.sort());
  } catch (error) {
    console.error('Get semesters error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get branches list
router.get('/data/branches', async (req, res) => {
  try {
    const branches = await Category.distinct('branch', { isActive: true });
    res.json(branches.sort());
  } catch (error) {
    console.error('Get branches error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get category statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = await Promise.all([
      Category.countDocuments({ isActive: true }),
      Note.countDocuments({ isActive: true, isApproved: true }),
      Category.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: null, totalNotes: { $sum: '$notesCount' } } }
      ])
    ]);

    res.json({
      totalCategories: stats[0],
      totalNotes: stats[1],
      totalNotesInCategories: stats[2][0]?.totalNotes || 0
    });
  } catch (error) {
    console.error('Get category stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
