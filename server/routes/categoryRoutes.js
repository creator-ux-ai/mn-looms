const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { isDatabaseConnected } = require('../config/db');
const { sampleCategories } = require('../data/sampleProducts');
const { protectAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

function makeSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// GET /api/categories (Public)
router.get('/', async (req, res) => {
  try {
    if (!isDatabaseConnected()) {
      return res.json({ categories: sampleCategories, previewMode: true });
    }
    const categories = await Category.find().sort({ name: 1 });
    return res.json({ categories, previewMode: false });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load categories.' });
  }
});

// POST /api/categories (Admin)
router.post('/', protectAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const slug = makeSlug(name);
    const exists = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (exists) {
      return res.status(400).json({ message: 'A category with this name already exists.' });
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description ? description.trim() : '',
    });

    return res.status(201).json({ category });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create category.' });
  }
});

// PUT /api/categories/:id (Admin)
router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const oldName = category.name;
    if (name && name.trim()) {
      category.name = name.trim();
      category.slug = makeSlug(name);
    }
    if (description !== undefined) {
      category.description = description.trim();
    }

    await category.save();

    // Keep products aligned if category was renamed
    if (oldName !== category.name) {
      await Product.updateMany({ category: oldName }, { category: category.name });
    }

    return res.json({ category });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update category.' });
  }
});

// DELETE /api/categories/:id (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    await category.deleteOne();
    return res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete category.' });
  }
});

module.exports = router;
