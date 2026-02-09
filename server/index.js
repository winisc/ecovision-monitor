const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const connectDB = require("./src/config/database");
const routes = require("./src/routes/routes");
const path = require("path");

const app = express();

// Conecta ao MongoDB
connectDB();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Permitir conexões de qualquer origem (ajuste para produção)
    methods: ["GET", "POST"],
  },
});

const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "50mb" })); // Aumentar limite se necessário

// Servir arquivos estáticos (imagens)
// Ajuste o caminho conforme onde sua pasta record_ia está relativa ao server/index.js
// Se record_ia está em ../record_ia
app.use("/images", express.static(path.join(__dirname, "../record_ia")));

// Configura rotas injetando io
app.use("/", routes(io));

// Eventos do Socket.IO
io.on("connection", (socket) => {
  console.log("👤 Frontend conectado:", socket.id);

  socket.on("disconnect", () => {
    console.log("Cw Frontend desconectado:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
