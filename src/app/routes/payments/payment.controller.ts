import { NextFunction, Request, Response, Router } from 'express';
import auth from '../auth/auth';
import { chargeMembership, chargesFor } from './payment.service';

const router = Router();

/**
 * Buy a premium membership
 * @auth required
 * @route {POST} /payments/membership
 * @bodyparam plan monthly | yearly
 * @bodyparam couponPercent number
 */
router.post('/payments/membership', auth.required, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const charge = await chargeMembership(req.auth?.user?.id, req.body.plan, Number(req.body.couponPercent) || 0);
    res.status(201).json({ charge });
  } catch (error) {
    next(error);
  }
});

/**
 * List my charges
 * @auth required
 * @route {GET} /payments
 */
router.get('/payments', auth.required, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const charges = await chargesFor(req.auth?.user?.id);
    res.json({ charges });
  } catch (error) {
    next(error);
  }
});

export default router;
