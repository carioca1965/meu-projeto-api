const orderService = require('../services/orderService');

async function create(req, res, next) {
  try {
    const order = await orderService.create(req.body);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const order = await orderService.getById(req.params.orderId);
    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const orders = await orderService.list();
    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const order = await orderService.update(req.params.orderId, req.body);
    res.status(200).json(order);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await orderService.remove(req.params.orderId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  create,
  getById,
  list,
  update,
  remove
};
