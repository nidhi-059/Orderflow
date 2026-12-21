import * as service from '../services/orderService.js';

export const create = async (req, res) => res.status(201).json(await service.placeOrder(req.body.items));
export const list = async (req, res) => res.json(await service.listOrders());
export const get = async (req, res) => res.json(await service.getOrder(req.params.id));
