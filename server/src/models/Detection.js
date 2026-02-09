const mongoose = require("mongoose");

const detectionSchema = new mongoose.Schema({
  timestamp: { type: String, required: true },
  imagem_mask: { type: String, required: true },
  imagem_original: { type: String, required: true },
  imagem_anotada: { type: String, required: true },
  itens_detectados: { type: Array, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Detection", detectionSchema);
