const detectionRepository = require("../repositories/detectionRepository");

class DetectionService {
  constructor(io) {
    this.io = io;
  }

  async processDetection(data) {
    try {
      // Salva no banco
      const id = await detectionRepository.create(data);

      // Adiciona ID ao objeto
      const result = { ...data, id };

      // Emite via Socket.IO
      if (this.io) {
        this.io.emit("new_detection", result);
      }

      return result;
    } catch (error) {
      throw error;
    }
  }

  async getHistory() {
    return await detectionRepository.getAll();
  }
}

module.exports = DetectionService;
