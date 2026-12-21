import * as service from '../services/productService.js';

export const list = async (req, res) => res.json(await service.listProducts());
export const get = async (req, res) => res.json(await service.getProduct(req.params.id));
export const create = async (req, res) => res.status(201).json(await service.createProduct(req.body));
export const update = async (req, res) => res.json(await service.updateProduct(req.params.id, req.body));
