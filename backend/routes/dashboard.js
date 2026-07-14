import express from 'express';
import { obtenerDashboard } from '../controllers/dashboard.controller.js';

const router = express.Router();

router.get('/', obtenerDashboard);

export default router;