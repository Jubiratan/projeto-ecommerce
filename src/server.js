const express = require('express');
const path = require('path');
const fs = require('fs');
const logger = require('./logger');
const metrics = require('./metrics');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware para medir tempo de resposta, requisições e erros
app.use((req, res, next) => {
  if (req.path === '/metrics') return next();

  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const isError = res.statusCode >= 400;
    metrics.recordRequest(duration, isError);
  });
  next();
});

// Rota que expõe as métricas para o monitoramento (Prometheus)
app.get('/metrics', (req, res) => {
  res.status(200).json(metrics.getMetrics());
});

app.get('/api/itens', (req, res) => {
  try {
    const filePath = path.join(__dirname, 'data', 'itens.json');
    const itens = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    logger.info('load_itens', 'Itens carregados com sucesso.');

    res.status(200).json({
      success: true,
      message: 'Itens carregados com sucesso.',
      data: itens
    });
  } catch (error) {
    logger.error('load_itens', 'FILE_READ_ERROR', 'Erro ao carregar os itens.');

    res.status(500).json({
      success: false,
      message: 'Erro ao carregar os itens.'
    });
  }
});

app.get('/pedido', (req, res) => {
  logger.info('page_pedido', 'Página de pedido acessada.');
  res.sendFile(path.join(__dirname, 'public', 'pedido.html'));
});

app.get('/', (req, res) => {
  logger.info('page_home', 'Página inicial acessada.');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((req, res) => {
  logger.error('not_found', 'ROUTE_404', `Rota não encontrada: ${req.originalUrl}`);

  res.status(404).json({
    success: false,
    message: 'Rota não encontrada.'
  });
});

// VULNERABILIDADE CONTROLADA PARA TESTE SAST (remover após validar)
app.get('/api/debug-calc', (req, res) => {
  const expr = req.query.expr || '1+1';
  const resultado = eval(expr);
  res.json({ resultado });
});

app.listen(PORT, () => {
  logger.info('server_start', `Servidor rodando em http://localhost:${PORT}`);
});