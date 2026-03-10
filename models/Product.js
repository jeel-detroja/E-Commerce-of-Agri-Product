const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Product title is required'],
    trim: true
  },
  brand: {
    type: String,
    required: [true, 'Brand name is required']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  subCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  price: {
    type: Number,
    required: [true, 'Selling price is required']
  },
  originalPrice: {
    type: Number,
    required: [true, 'Original MRP is required']
  },
  quantityVolume: {
    type: String,
    required: [true, 'Packaging size is required (e.g., 500ml, 1kg, 100 Seeds) भी']
  },
  description: {
    type: String,
    required: [true, 'Product description is required']
  },
  // Specific Agri Details
  activeIngredients: {
    type: String,
    description: "Chemical composition, e.g., Imidacloprid 17.8% SL"
  },
  usageInstructions: {
    dosage: { type: String }, // e.g., "1-2 ml per Liter of water"
    method: { type: String }, // e.g., "Foliar Spray, Drip Irrigation"
    targetCrops: [{ type: String }], // e.g., ["Cotton", "Chilli", "Tomato"]
    targetPests: [{ type: String }] // e.g., ["Aphids", "Jassids", "Whitefly"]
  },
  // Frontend Display Details
  images: [{
    type: String,
    default: 'placeholder.jpg' // In production, these will be Cloudinary/S3 URLs
  }],
  badge: {
    type: String, // e.g., "Best Seller", "New", "-30%", "Organic"
    default: null
  },
  icon: {
    type: String, // FA icon fallback for missing images (matches your current UI)
    default: 'fa-box'
  },
  isOrganic: {
    type: Boolean,
    default: false
  },
  // Inventory & Engagement
  countInStock: {
    type: Number,
    required: true,
    default: 0
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewsCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Virtual for calculating discount percentage
productSchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice && this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

// Ensure virtuals are included when converting to JSON
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);