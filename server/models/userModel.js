const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['user', 'admin', 'super-admin'],
    default: 'user'
  },
  refreshToken: { type: String, default: null }
}, { timestamps: true });

// Ensure schema strictness to help avoid injection via arbitrary fields.
module.exports = mongoose.model('User', userSchema);
