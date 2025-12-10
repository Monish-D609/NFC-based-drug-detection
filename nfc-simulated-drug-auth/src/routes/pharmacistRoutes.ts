import { Router } from 'express';
import {
    createPharmacist,
    getPharmacists,
    getPharmacist,
    updatePharmacistStatus,
    deletePharmacist
} from '../controllers/pharmacistController';

const router = Router();

/**
 * @swagger
 * /api/pharmacists:
 *   post:
 *     summary: Create a new pharmacist
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pharmacistId
 *               - name
 *               - phone
 *             properties:
 *               pharmacistId:
 *                 type: string
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [active, blocked]
 *     responses:
 *       201:
 *         description: Pharmacist created successfully
 */
router.post('/', createPharmacist);

/**
 * @swagger
 * /api/pharmacists:
 *   get:
 *     summary: Get all pharmacists
 *     responses:
 *       200:
 *         description: List of pharmacists
 */
router.get('/', getPharmacists);

/**
 * @swagger
 * /api/pharmacists/{id}:
 *   get:
 *     summary: Get pharmacist by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pharmacist details
 */
router.get('/:id', getPharmacist);

/**
 * @swagger
 * /api/pharmacists/{id}/status:
 *   patch:
 *     summary: Update pharmacist status
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, blocked]
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch('/:id/status', updatePharmacistStatus);

/**
 * @swagger
 * /api/pharmacists/{id}:
 *   delete:
 *     summary: Delete a pharmacist
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Pharmacist deleted
 */
router.delete('/:id', deletePharmacist);

export default router;
