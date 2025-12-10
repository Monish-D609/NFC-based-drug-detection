import { Router } from 'express';
import blockchainService from '../services/blockchainService';

const router = Router();

/**
 * @swagger
 * /api/blockchain/health:
 *   get:
 *     summary: Check blockchain service health
 *     responses:
 *       200:
 *         description: Blockchain service status
 */
router.get('/health', async (req, res) => {
    try {
        const status = await blockchainService.getStatus();
        const available = await blockchainService.isAvailable();
        
        res.status(200).json({
            available,
            status,
            message: available ? 'Blockchain service is running' : 'Blockchain service unavailable'
        });
    } catch (error) {
        res.status(500).json({ message: 'Error checking blockchain status', error });
    }
});

/**
 * @swagger
 * /api/blockchain/verify:
 *   post:
 *     summary: Verify and record a tag on blockchain
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - tagId
 *               - signalHash
 *             properties:
 *               tagId:
 *                 type: string
 *               signalHash:
 *                 type: string
 *               verifier:
 *                 type: string
 *     responses:
 *       200:
 *         description: Verification result
 */
router.post('/verify', async (req, res) => {
    const { tagId, signalHash, verifier } = req.body;

    if (!tagId || !signalHash) {
        return res.status(400).json({ message: 'tagId and signalHash are required' });
    }

    try {
        const result = await blockchainService.recordVerification(
            tagId,
            { phone_id: tagId, signal_hash: signalHash },
            verifier || 'anonymous'
        );

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error recording verification', error });
    }
});

/**
 * @swagger
 * /api/blockchain/check/{tagId}/{signalHash}:
 *   get:
 *     summary: Check if a tag verification exists on blockchain
 *     parameters:
 *       - in: path
 *         name: tagId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: signalHash
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Verification status
 */
router.get('/check/:tagId/:signalHash', async (req, res) => {
    const { tagId, signalHash } = req.params;

    try {
        const result = await blockchainService.checkSignalStatus(tagId, signalHash);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error checking signal', error });
    }
});

/**
 * @swagger
 * /api/blockchain/verifications:
 *   get:
 *     summary: Get all blockchain verifications
 *     responses:
 *       200:
 *         description: List of verifications
 */
router.get('/verifications', async (req, res) => {
    try {
        const result = await blockchainService.getAllVerifications();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching verifications', error });
    }
});

/**
 * @swagger
 * /api/blockchain/contract:
 *   get:
 *     summary: Get smart contract info
 *     responses:
 *       200:
 *         description: Contract information
 */
router.get('/contract', async (req, res) => {
    try {
        const result = await blockchainService.getContractInfo();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error getting contract info', error });
    }
});

export default router;
