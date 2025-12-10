import { Request, Response } from 'express';
import ScanLog from '../models/ScanLog';

// Function to log a scan
export const logScan = async (req: Request, res: Response) => {
    const { utid, result, ip, location } = req.body;

    try {
        const scanLog = new ScanLog({
            utid,
            scanTime: new Date(),
            ip,
            location,
            result
        });

        await scanLog.save();
        res.status(201).json({
            message: 'Scan logged successfully',
            utid: scanLog.utid,
            result: scanLog.result,
            scanTime: scanLog.scanTime,
            ip: scanLog.ip,
            location: scanLog.location,
            scanLog,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error logging scan', error });
    }
};

// Function to retrieve scan logs
export const getScanLogs = async (req: Request, res: Response) => {
    const { utid } = req.params;

    try {
        const query = utid ? { utid } : {};
        // Keep insertion order (tests expect first-in-first-out)
        const logs = await ScanLog.find(query).sort({ _id: 1 });
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving scan logs', error });
    }
};

export const getScanLogByUtid = async (req: Request, res: Response) => {
    const { utid } = req.params;

    try {
        const log = await ScanLog.findOne({ utid }).sort({ _id: 1 });
        if (!log) return res.status(404).json({ message: 'Scan log not found' });
        res.status(200).json(log);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving scan log', error });
    }
};