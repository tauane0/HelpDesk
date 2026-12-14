
import express from "express";

const app = express();

const PORT = Number(process.env.PORT) || 3000;

// Rota para verificar se a API está funcionando
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "API HelpDesk funcionando!"
  });
});

// Inicialização do servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
