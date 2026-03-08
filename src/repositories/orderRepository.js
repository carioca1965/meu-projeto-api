const { pool } = require('../config/database');

/**
 * Insert a new order and its items in a single transaction.
 */
async function insertOrder(orderId, value, creationDate, items) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'INSERT INTO "Order" ("orderId", "value", "creationDate") VALUES ($1, $2, $3)',
      [orderId, value, creationDate]
    );
    for (const item of items) {
      await client.query(
        'INSERT INTO "Items" ("orderId", "productId", "quantity", "price") VALUES ($1, $2, $3, $4)',
        [orderId, item.productId, item.quantity, item.price]
      );
    }
    await client.query('COMMIT');
    return { orderId, value, creationDate, items };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Find order by orderId with its items.
 */
async function findById(orderId) {
  const orderResult = await pool.query(
    'SELECT "orderId", "value", "creationDate" FROM "Order" WHERE "orderId" = $1',
    [orderId]
  );
  if (orderResult.rows.length === 0) return null;
  const row = orderResult.rows[0];
  const itemsResult = await pool.query(
    'SELECT "productId", "quantity", "price" FROM "Items" WHERE "orderId" = $1 ORDER BY "productId"',
    [orderId]
  );
  const items = itemsResult.rows.map(r => ({
    productId: r.productId,
    quantity: r.quantity,
    price: parseFloat(r.price)
  }));
  return {
    orderId: row.orderId,
    value: parseFloat(row.value),
    creationDate: row.creationDate,
    items
  };
}

/**
 * List all orders with their items.
 */
async function findAll() {
  const orderResult = await pool.query(
    'SELECT "orderId", "value", "creationDate" FROM "Order" ORDER BY "creationDate" DESC'
  );
  const orders = [];
  for (const row of orderResult.rows) {
    const itemsResult = await pool.query(
      'SELECT "productId", "quantity", "price" FROM "Items" WHERE "orderId" = $1 ORDER BY "productId"',
      [row.orderId]
    );
    orders.push({
      orderId: row.orderId,
      value: parseFloat(row.value),
      creationDate: row.creationDate,
      items: itemsResult.rows.map(r => ({
        productId: r.productId,
        quantity: r.quantity,
        price: parseFloat(r.price)
      }))
    });
  }
  return orders;
}

/**
 * Update order and replace its items in a transaction.
 */
async function updateOrder(orderId, value, creationDate, items) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const updateResult = await client.query(
      'UPDATE "Order" SET "value" = $1, "creationDate" = $2 WHERE "orderId" = $3',
      [value, creationDate, orderId]
    );
    if (updateResult.rowCount === 0) {
      await client.query('ROLLBACK');
      return false;
    }
    await client.query('DELETE FROM "Items" WHERE "orderId" = $1', [orderId]);
    for (const item of items) {
      await client.query(
        'INSERT INTO "Items" ("orderId", "productId", "quantity", "price") VALUES ($1, $2, $3, $4)',
        [orderId, item.productId, item.quantity, item.price]
      );
    }
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Delete order and its items (Items deleted by CASCADE or explicitly first).
 */
async function deleteOrder(orderId) {
  const result = await pool.query('DELETE FROM "Order" WHERE "orderId" = $1', [orderId]);
  return result.rowCount > 0;
}

module.exports = {
  insertOrder,
  findById,
  findAll,
  updateOrder,
  deleteOrder
};
