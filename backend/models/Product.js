const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type: Number,
      default: 0,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    brand: { type: String, default: '' },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
      },
    ],
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    ratings: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    tags: [String],
    specifications: [{ key: String, value: String }],
    variants: [
      {
        name: String, // e.g., "Color", "Size"
        options: [String],
      },
    ],
    // Flash sale fields
    isFlashSale: { type: Boolean, default: false },
    flashSaleEndsAt: Date,
    flashSaleDiscount: { type: Number, default: 0 }, // percentage

    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    slug: { type: String, unique: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual: effective price (after discount)
productSchema.virtual('effectivePrice').get(function () {
  if (this.isFlashSale && this.flashSaleDiscount > 0) {
    return +(this.price * (1 - this.flashSaleDiscount / 100)).toFixed(2);
  }
  return this.discountPrice > 0 ? this.discountPrice : this.price;
});

// Text index for search
productSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' });
productSchema.index({ category: 1, price: 1 });
productSchema.index({ isFlashSale: 1, flashSaleEndsAt: 1 });

// Auto-generate slug
productSchema.pre('save', function () {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') + '-' + Date.now();
  }
});

module.exports = mongoose.model('Product', productSchema);
