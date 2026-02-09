const express = require("express");
const router = express.Router();
const DetectionController = require("../controllers/detectionController");
const DetectionService = require("../services/detectionService");

module.exports = (io) => {
  const detectionService = new DetectionService(io);
  const detectionController = new DetectionController(detectionService);

  // Rota de status
  router.get("/", (req, res) => {
    res.send("Pollution Detection Server is Running!");
  });

  // Webhook para receber dados
  router.post("/webhook", detectionController.create);

  // Rota para buscar histórico (opcional, útil pro frontend)
  router.get("/history", detectionController.getHistory);

  return router;
};
