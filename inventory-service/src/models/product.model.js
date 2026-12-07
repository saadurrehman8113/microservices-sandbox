const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  productId: {
    type: String,
    unique: true,
  },
  name: String,
  stock: Number,
});

module.exports = mongoose.model("Product", productSchema);
