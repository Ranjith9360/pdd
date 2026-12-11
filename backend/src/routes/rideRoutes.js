import express from 'express';
import {
  createRide,
  getRides,
  getRideById,
  updateRideStatus,
  cancelRide,
  rateRide,
  getNearbyRides,
  sendRideSos,
  matchRides,
  verifyRidePin,
} from '../controllers/rideController.js';

const router = express.Router();

router.post('/', createRide);
router.get('/', getRides);
router.post('/nearby', getNearbyRides);
router.post('/match', matchRides);
router.get('/:id', getRideById);
router.patch('/:id/status', updateRideStatus);
router.post('/:id/cancel', cancelRide);
router.post('/:id/rate', rateRide);
router.post('/:id/sos', sendRideSos);
router.post('/:id/verify-pin', verifyRidePin);

export default router;
