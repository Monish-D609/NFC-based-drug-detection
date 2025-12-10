import { Router } from 'express';
import { createTag, verifyTag, getTags } from '../controllers/tagController';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Tags
 *   description: Endpoints for NFC-Simulated drug tag creation & verification
 */

/**
 * @swagger
 * /api/createTag:
 *   post:
 *     summary: Create a new NFC-simulated drug tag
 *     tags: [Tags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               drugName:
 *                 type: string
 *                 example: Levipil 500
 *               manufacturer:
 *                 type: string
 *                 example: Sun Pharma
 *     responses:
 *       201:
 *         description: Tag created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 utid:
 *                   type: string
 *                   example: "d4a1b3c8e9f01234"
 *                 hash:
 *                   type: string
 *                   example: "9df12aa8c0b12cead93f12e6ee21c1ab"
 *                 message:
 *                   type: string
 *                   example: "Tag created successfully"
 *       500:
 *         description: Server error
 */
router.post('/createTag', createTag);
// Legacy/compat route: some frontends call /api/tags — provide both
router.get('/getTags', getTags);
router.get('/tags', getTags);

/**
 * @swagger
 * /api/verifyTag:
 *   post:
 *     summary: Verify an NFC-simulated tag's authenticity
 *     tags: [Tags]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               utid:
 *                 type: string
 *                 example: "d4a1b3c8e9f01234"
 *               responseHash:
 *                 type: string
 *                 example: "91ab203fd0049bca91c0a6812c9d55ac"
 *     responses:
 *       200:
 *         description: Tag verification success/failure
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 valid:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Tag is authentic"
 *       400:
 *         description: Invalid or tampered tag
 *       500:
 *         description: Server error
 */
router.post('/verifyTag', verifyTag);

export default router;