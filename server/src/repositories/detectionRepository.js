const Detection = require("../models/Detection");

class DetectionRepository {
  async create(data) {
    const detection = new Detection(data);
    await detection.save();
    return detection._id;
  }

  async getAll() {
    return await Detection.find().sort({ createdAt: -1 });
  }
}

module.exports = new DetectionRepository();
