const mongoose = require('mongoose');

const PublicationSchema = new mongoose.Schema({
  title: String,
  authors: String,
  journal: String,
  cited: Number,
}, { timestamps: true });

module.exports = mongoose.model('Publication', PublicationSchema);
