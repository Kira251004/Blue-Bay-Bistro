// models/MenuItem.js: the shape of a dish in the database, plus its rules.
import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], unique: true, trim: true },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: ['Starters', 'Mains', 'Desserts', 'Beverages'], message: '{VALUE} is not a valid category' },
    },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    ingredients: [String],
    price: { type: Number, required: [true, 'Price is required'], min: [0.5, 'Price must be at least $0.50'] },
    dietary: [String], // e.g. ['vegetarian', 'gluten-free']
    emoji: { type: String, default: '🍽️' },
    available: { type: Boolean, default: true },
    isSpecial: { type: Boolean, default: false },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

export default mongoose.model('MenuItem', menuItemSchema);