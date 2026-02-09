class DetectionController {
  constructor(detectionService) {
    this.detectionService = detectionService;
  }

  // Bind methods to instance to keep 'this' context
  create = async (req, res) => {
    try {
      const data = req.body;
      console.log("📦 [Webhook] Nova detecção recebida!");

      const result = await this.detectionService.processDetection(data);

      console.log(`✅ Detecção salva com ID: ${result.id}`);
      res
        .status(200)
        .json({ message: "Dados salvos e propagados!", id: result.id });
    } catch (error) {
      console.error("Erro no controller:", error);
      res.status(500).json({ error: error.message });
    }
  };

  getHistory = async (req, res) => {
    try {
      const history = await this.detectionService.getHistory();
      res.status(200).json(history);
    } catch (error) {
      console.error("Erro ao buscar histórico:", error);
      res.status(500).json({ error: error.message });
    }
  };
}

module.exports = DetectionController;
