import { DashboardService } from '../services/dashboard.service.js';

export const obtenerDashboard = async (req, res) => {
  try {

    const data = await DashboardService.obtenerEstadisticas();

    res.json(data);

  } catch (err) {

    console.error("ERROR DASHBOARD:", err);

    res.status(500).json({
      error: err.message,
      stack: err.stack
    });

  }
};
