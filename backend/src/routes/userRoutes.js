import express from 'express';
import { getUserProfile, updateUserProfile, getUserRides, getWallet, addWalletFunds, sendSosAlert, getDriverAnalytics } from '../controllers/userController.js';

const router = express.Router();

router.get('/:id', getUserProfile);
router.put('/:id', updateUserProfile);
router.get('/:id/rides', getUserRides);
router.get('/:id/wallet', getWallet);
router.post('/:id/wallet/add', addWalletFunds);
router.post('/:id/sos', sendSosAlert);
router.get('/:id/driver/analytics', getDriverAnalytics);

export default router;
