const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String
  },
  // Allows for Sub-categories (e.g., Seeds -> Vegetable Seeds)
  parentCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  // Matches the font-awesome icon used in your frontend
  icon: {
    type: String, 
    default: 'fa-box'
  }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);