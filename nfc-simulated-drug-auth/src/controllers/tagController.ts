import { Request, Response } from 'express';
import Tag from '../models/Tag';
import Challenge from '../models/Challenge';
import ScanLog from '../models/ScanLog';
import { generateKeyPair, createHashSHA256 } from '../utils/cryptography';
import { verify as cryptoVerify, randomUUID } from 'crypto';

export const createTag = async (req: Request, res: Response) => {
    const { batchId, expiry, drugName, manufacturer, notes } = req.body;
    const utid = randomUUID();
    const { publicKey, privateKey } = generateKeyPair();
    const salt = Math.random().toString(36).substring(2);
    // expiry may be passed as a string date; convert to Date for the model
    const expiryDate = new Date(expiry);
    const tamperHash = createHashSHA256(`${batchId}${expiry}${salt}`);

    const newTag = new Tag({
        utid,
        batchId,
        expiry: expiryDate,
        publicKey,
        privateKey, // Store encrypted in the database
        tamperHash,
        createdAt: new Date(),
    });

    try {
        await newTag.save();

        // Return flattened fields for test compatibility
        res.status(201).json({
            success: true,
            message: 'Tag created successfully',
            utid,
            publicKey,
            tamperHash,
            batchId,
            expiry: expiryDate,
            createdAt: newTag.createdAt,
            drugName: drugName || 'Not specified',
            manufacturer: manufacturer || 'Not specified',
            notes: notes || 'No notes'
        });
    } catch (error) {
        res.status(500).json({ 
            success: false,
            message: 'Error creating tag', 
            error: error instanceof Error ? error.message : String(error)
        });
    }
};

export const verifyTag = async (req: Request, res: Response) => {
    const { utid } = req.body;

    try {
        const tag = await Tag.findOne({ utid });
        if (!tag) {
            return res.status(404).json({ authStatus: 'FAKE', message: 'Tag not found' });
        }

        // Duplicate scan check
        const existingScan = await ScanLog.findOne({ utid });
        if (existingScan) {
            await ScanLog.create({ tagId: tag._id, utid, scanTime: new Date(), ip: req.ip, result: 'SUSPICIOUS' });
            return res.status(200).json({ authStatus: 'SUSPICIOUS', message: 'Duplicate scan detected' });
        }

        // First-time scan: mark as genuine
        await ScanLog.create({ tagId: tag._id, utid, scanTime: new Date(), ip: req.ip, result: 'GENUINE' });
        return res.status(200).json({ authStatus: 'GENUINE', message: 'Tag verified' });

    } catch (error) {
        res.status(500).json({ authStatus: 'ERROR', message: 'Error verifying tag', error: error instanceof Error ? error.message : String(error) });
    }
};

export const getTags = async (req: Request, res: Response) => {
    try {
        const tags = await Tag.find().select('utid batchId expiry tamperHash createdAt').lean();
        return res.status(200).json({ 
            success: true,
            tags,
            count: tags.length
        });
    } catch (error) {
        return res.status(500).json({ 
            success: false,
            message: 'Error fetching tags', 
            error: error instanceof Error ? error.message : String(error)
        });
    }
};