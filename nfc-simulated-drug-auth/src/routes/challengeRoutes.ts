import { Router } from 'express';
import { getChallenge, verifyChallengeResponse } from '../controllers/challengeController';

const router = Router();

// Route to request a challenge for a given UTID
router.get('/getChallenge/:utid', getChallenge);

// Route to verify the challenge response
router.post('/verifyTag', verifyChallengeResponse);

export default router;