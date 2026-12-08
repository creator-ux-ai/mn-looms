const express = require('express');
const Product = require('../models/Product');
const { isDatabaseConnected } = require('../config/db');
const { sampleProducts } = require('../data/sampleProducts');
const { protectAdmin } = require('../middleware/authMiddleware');
const { uploadProductImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

const uploadProductImages = uploadProductImage.fields([
  { name: 'imageFile', maxCount: 1 },
  { name: 'extraImage1', maxCount: 1 },
  { name: 'extraImage2', maxCount: 1 },
  { name: 'extraImage3', maxCount: 1 },
  { name: 'extraImage4', maxCount: 1 },
]);

function makeSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function collectGalleryImages(files, body) {
  const result = [];
  for (let i = 1; i <= 4; i++) {
    const uploaded = files?.[`extraImage${i}`]?.[0];
    const urlValue = body?.[`extraImageUrl${i}`];
    if (uploaded) {
      result.push(`/uploads/products/${uploaded.filename}`);
    } else if (urlValue && urlValue.trim()) {
      result.push(urlValue.trim());
    }
  }
  return result;
}

// GET /api/products (Public)
router.get('/', async (req, res) => {
  try {
    const { search = '', category = '', featured = '', sort = 'newest' } = req.query;

    if (!isDatabaseConnected()) {
      let filtered = [...sampleProducts];

      if (category && category !== 'All') {
        filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }
      if (featured === 'true') {
        filtered = filtered.filter((p) => p.featured);
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            (p.composition && p.composition.toLowerCase().includes(q))
        );
      }
      if (sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
      if (sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);

      return res.json({ products: filtered, previewMode: true });
    }

    const query = {};
    if (category && category !== 'All') {
      query.category = category;
    }
    if (featured === 'true') {
      query.featured = true;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { name: regex },
        { category: regex },
        { description: regex },
        { composition: regex },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const products = await Product.find(query).sort(sortOption);
    return res.json({ products, previewMode: false });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load products.' });
  }
});

// GET /api/products/:id (Public)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDatabaseConnected()) {
      const found = sampleProducts.find((p) => p._id === id || p.slug === id);
      if (!found) return res.status(404).json({ message: 'Product not found.' });
      return res.json({ product: found, previewMode: true });
    }

    let product = null;
    if (/^[0-9a-fA-F]{24}$/.test(id)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ slug: id });
    }
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    return res.json({ product, previewMode: false });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load product details.' });
  }
});

// POST /api/products (Admin)
router.post('/', protectAdmin, uploadProductImages, async (req, res) => {
  try {
    const {
      name,
      category,
      price,
      unit,
      stock,
      width,
      composition,
      minOrderQty,
      description,
      featured,
      imageUrl,
    } = req.body;

    if (!name || !category || price === undefined || !description) {
      return res.status(400).json({
        message: 'Name, category, price, and description are required.',
      });
    }

    const mainFile = req.files?.imageFile?.[0];
    let imagePath = '/images/fabric-poplin.svg';
    if (mainFile) {
      imagePath = `/uploads/products/${mainFile.filename}`;
    } else if (imageUrl && imageUrl.trim()) {
      imagePath = imageUrl.trim();
    }

    const galleryImages = collectGalleryImages(req.files, req.body);

    const product = await Product.create({
      name: name.trim(),
      slug: `${makeSlug(name)}-${Date.now().toString().slice(-4)}`,
      category: category.trim(),
      price: Number(price),
      unit: unit ? unit.trim() : 'For 1 saree',
      stock: Number(stock || 0),
      gsm: '',
      width: width ? width.trim() : '',
      weave: '',
      composition: composition ? composition.trim() : '',
      minOrderQty: Number(minOrderQty || 1),
      image: imagePath,
      galleryImages,
      description: description.trim(),
      featured: featured === 'true' || featured === true,
    });

    return res.status(201).json({ product });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create product.' });
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protectAdmin, uploadProductImages, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const {
      name,
      category,
      price,
      unit,
      stock,
      width,
      composition,
      minOrderQty,
      description,
      featured,
      imageUrl,
    } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (category !== undefined) product.category = category.trim();
    if (price !== undefined) product.price = Number(price);
    if (unit !== undefined) product.unit = unit.trim();
    if (stock !== undefined) product.stock = Number(stock);
    if (width !== undefined) product.width = width.trim();
    if (composition !== undefined) product.composition = composition.trim();
    if (minOrderQty !== undefined) product.minOrderQty = Number(minOrderQty);
    if (description !== undefined) product.description = description.trim();
    if (featured !== undefined) {
      product.featured = featured === 'true' || featured === true;
    }

    const mainFile = req.files?.imageFile?.[0];
    if (mainFile) {
      product.image = `/uploads/products/${mainFile.filename}`;
    } else if (imageUrl && imageUrl.trim()) {
      product.image = imageUrl.trim();
    }

    product.galleryImages = collectGalleryImages(req.files, req.body);

    await product.save();
    return res.json({ product });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update product.' });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    await product.deleteOne();
    return res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete product.' });
  }
});

module.exports = router;
