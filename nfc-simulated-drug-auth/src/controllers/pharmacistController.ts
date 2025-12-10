import { Request, Response } from 'express';
import Pharmacist from '../models/Pharmacist';

// Create a new pharmacist
export const createPharmacist = async (req: Request, res: Response) => {
    const { pharmacistId, name, phone, status } = req.body;

    if (!pharmacistId || !name || !phone) {
        return res.status(400).json({ message: 'pharmacistId, name, and phone are required' });
    }

    try {
        const existing = await Pharmacist.findOne({ pharmacistId });
        if (existing) {
            return res.status(409).json({ message: 'Pharmacist with this ID already exists' });
        }

        const pharmacist = await Pharmacist.create({
            pharmacistId,
            name,
            phone,
            status: status || 'active'
        });

        res.status(201).json({
            message: 'Pharmacist created successfully',
            pharmacist
        });
    } catch (error) {
        res.status(500).json({ message: 'Error creating pharmacist', error });
    }
};

// Get all pharmacists
export const getPharmacists = async (req: Request, res: Response) => {
    try {
        const pharmacists = await Pharmacist.find().sort({ createdAt: -1 });
        res.status(200).json({ pharmacists });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pharmacists', error });
    }
};

// Get pharmacist by ID
export const getPharmacist = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const pharmacist = await Pharmacist.findOne({ pharmacistId: id });
        if (!pharmacist) {
            return res.status(404).json({ message: 'Pharmacist not found' });
        }
        res.status(200).json({ pharmacist });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching pharmacist', error });
    }
};

// Update pharmacist status
export const updatePharmacistStatus = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['active', 'blocked'].includes(status)) {
        return res.status(400).json({ message: 'Valid status (active/blocked) is required' });
    }

    try {
        const pharmacist = await Pharmacist.findOneAndUpdate(
            { pharmacistId: id },
            { status },
            { new: true }
        );

        if (!pharmacist) {
            return res.status(404).json({ message: 'Pharmacist not found' });
        }

        res.status(200).json({ message: 'Pharmacist status updated', pharmacist });
    } catch (error) {
        res.status(500).json({ message: 'Error updating pharmacist', error });
    }
};

// Delete pharmacist
export const deletePharmacist = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const pharmacist = await Pharmacist.findOneAndDelete({ pharmacistId: id });
        if (!pharmacist) {
            return res.status(404).json({ message: 'Pharmacist not found' });
        }
        res.status(200).json({ message: 'Pharmacist deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting pharmacist', error });
    }
};
