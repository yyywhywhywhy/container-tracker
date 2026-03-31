import { Router } from 'express';
import {
  getAllContainers,
  getContainerById,
  createContainer,
  updateContainer,
  deleteContainer,
} from '../models/Container.js';

const router = Router();

const VALID_STATUSES = ['Booked', 'In Transit', 'At Port', 'Delivered', 'Delayed'];

function ok(res, data, message = 'OK', status = 200) {
  return res.status(status).json({ data, message, error: null });
}

function fail(res, error, status = 400) {
  return res.status(status).json({ data: null, message: null, error });
}

// GET /api/containers
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    if (status && !VALID_STATUSES.includes(status)) {
      return fail(res, `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }
    const data = await getAllContainers({ status, search });
    ok(res, data);
  } catch (err) {
    console.error(err);
    fail(res, 'Failed to fetch containers', 500);
  }
});

// GET /api/containers/:id
router.get('/:id', async (req, res) => {
  try {
    const data = await getContainerById(req.params.id);
    if (!data) return fail(res, 'Container not found', 404);
    ok(res, data);
  } catch (err) {
    console.error(err);
    fail(res, 'Failed to fetch container', 500);
  }
});

// POST /api/containers
router.post('/', async (req, res) => {
  try {
    const { container_number, status } = req.body;

    if (!container_number?.trim()) {
      return fail(res, 'container_number is required');
    }
    if (status && !VALID_STATUSES.includes(status)) {
      return fail(res, `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    const data = await createContainer(req.body);
    ok(res, data, 'Container created', 201);
  } catch (err) {
    if (err.code === '23505') return fail(res, 'Container number already exists', 409);
    console.error(err);
    fail(res, 'Failed to create container', 500);
  }
});

// PUT /api/containers/:id
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    if (status && !VALID_STATUSES.includes(status)) {
      return fail(res, `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    const data = await updateContainer(req.params.id, req.body);
    if (!data) return fail(res, 'Container not found', 404);
    ok(res, data, 'Container updated');
  } catch (err) {
    if (err.code === '23505') return fail(res, 'Container number already exists', 409);
    console.error(err);
    fail(res, 'Failed to update container', 500);
  }
});

// DELETE /api/containers/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await deleteContainer(req.params.id);
    if (!deleted) return fail(res, 'Container not found', 404);
    ok(res, null, 'Container deleted');
  } catch (err) {
    console.error(err);
    fail(res, 'Failed to delete container', 500);
  }
});

export default router;
