require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const orderRoutes = require('./src/routes/orderRoutes');
const authRoutes = require('./src/routes/authRoutes');
const errorHandler = require('./src/middleware/errorHandler');
const swaggerSpec = require('./src/docs/swagger.js');

const app = express();
app.use(express.json());

// Swagger API docs at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Auth: login (no JWT required)
app.use('/auth', authRoutes);
// Orders: all routes require JWT
app.use('/order', orderRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
