const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    unit: {
      type: String,
      default: 'per meter',
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    gsm: {
      type: String,
      default: '',
      trim: true,
    },
    width: {
      type: String,
      default: '',
      trim: true,
    },
    weave: {
      type: String,
      default: '',
      trim: true,
    },
    composition: {
      type: String,
      default: '',
      trim: true,
    },
    minOrderQty: {
      type: Number,
      default: 1,
      min: 1,
    },
    image: {
      type: String,
      required: [true, 'Product image is required'],
    },
    galleryImages: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
