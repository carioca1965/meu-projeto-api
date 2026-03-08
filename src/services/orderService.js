const orderRepository = require('../repositories/orderRepository');

/**
 * Maps request body (API format) to internal order model (DB format).
 * numeroPedido -> orderId, valorTotal -> value, dataCriacao -> creationDate (ISO),
 * items: idItem -> productId (number), quantidadeItem -> quantity, valorItem -> price.
 */
function mapRequestBodyToOrder(body) {
  const creationDate = body.dataCriacao
    ? new Date(body.dataCriacao).toISOString()
    : null;
  const items = (body.items || []).map(item => ({
    productId: parseInt(item.idItem, 10),
    quantity: parseInt(item.quantidadeItem, 10) || 0,
    price: parseFloat(item.valorItem) || 0
  }));
  return {
    orderId: body.numeroPedido,
    value: parseFloat(body.valorTotal) || 0,
    creationDate,
    items
  };
}

/**
 * Validates required fields for create/update. Throws error with statusCode 400 if invalid.
 */
function validateOrderBody(body) {
  if (!body || typeof body !== 'object') {
    const err = new Error('Body must be a JSON object');
    err.statusCode = 400;
    throw err;
  }
  if (!body.numeroPedido || String(body.numeroPedido).trim() === '') {
    const err = new Error('numeroPedido is required');
    err.statusCode = 400;
    throw err;
  }
  if (body.valorTotal == null || body.valorTotal === '') {
    const err = new Error('valorTotal is required');
    err.statusCode = 400;
    throw err;
  }
  if (!body.dataCriacao) {
    const err = new Error('dataCriacao is required');
    err.statusCode = 400;
    throw err;
  }
  if (!Array.isArray(body.items)) {
    const err = new Error('items must be an array');
    err.statusCode = 400;
    throw err;
  }
  for (let i = 0; i < body.items.length; i++) {
    const it = body.items[i];
    if (it.idItem == null || it.quantidadeItem == null || it.valorItem == null) {
      const err = new Error(`items[${i}] must have idItem, quantidadeItem and valorItem`);
      err.statusCode = 400;
      throw err;
    }
  }
}

async function create(body) {
  validateOrderBody(body);
  const order = mapRequestBodyToOrder(body);
  try {
    await orderRepository.insertOrder(
      order.orderId,
      order.value,
      order.creationDate,
      order.items
    );
    return order;
  } catch (err) {
    if (err.code === '23505') {
      const conflict = new Error('Order with this numeroPedido already exists');
      conflict.statusCode = 409;
      throw conflict;
    }
    throw err;
  }
}

async function getById(orderId) {
  const order = await orderRepository.findById(orderId);
  if (!order) {
    const err = new Error('Pedido não encontrado');
    err.statusCode = 404;
    throw err;
  }
  return order;
}

async function list() {
  return orderRepository.findAll();
}

async function update(orderId, body) {
  validateOrderBody(body);
  const order = mapRequestBodyToOrder(body);
  const updated = await orderRepository.updateOrder(
    orderId,
    order.value,
    order.creationDate,
    order.items
  );
  if (!updated) {
    const err = new Error('Pedido não encontrado');
    err.statusCode = 404;
    throw err;
  }
  return orderRepository.findById(orderId);
}

async function remove(orderId) {
  const deleted = await orderRepository.deleteOrder(orderId);
  if (!deleted) {
    const err = new Error('Pedido não encontrado');
    err.statusCode = 404;
    throw err;
  }
}

module.exports = {
  create,
  getById,
  list,
  update,
  remove
};
