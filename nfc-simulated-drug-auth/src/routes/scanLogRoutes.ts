import { Router } from 'express';
import { logScan, getScanLogs, getScanLogByUtid } from '../controllers/scanLogController';

const router = Router();

// Route to log a scan
router.post('/log', logScan);
router.post('/logScan', logScan); // compat for tests
router.get('/getScanLogs', getScanLogs);
router.get('/getScanLog/:utid', getScanLogByUtid);

export default router;