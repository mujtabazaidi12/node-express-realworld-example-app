import HttpException from '../../models/http-exception.model';

export type Plan = 'monthly' | 'yearly';

const PRICES_IN_CENTS: Record<Plan, number> = {
  monthly: 499,
  yearly: 4990,
};

export interface Charge {
  userId: number;
  plan: Plan;
  amountInCents: number;
  currency: 'USD';
}

const charges: Charge[] = [];

/** Price of a premium membership after a coupon, in cents. */
export const priceFor = (plan: Plan, couponPercent = 0): number => {
  if (!(plan in PRICES_IN_CENTS)) {
    throw new HttpException(422, { errors: { plan: ['is invalid'] } });
  }
  if (couponPercent < 0 || couponPercent > 100) {
    throw new HttpException(422, { errors: { coupon: ['is invalid'] } });
  }
  const base = PRICES_IN_CENTS[plan];
  return Math.floor(base * (1 - couponPercent / 100));
};

/** Records a premium membership charge. No payment provider is called in this example app. */
export const chargeMembership = async (userId: number, plan: Plan, couponPercent = 0): Promise<Charge> => {
  const charge: Charge = { userId, plan, amountInCents: priceFor(plan, couponPercent), currency: 'USD' };
  charges.push(charge);
  return charge;
};

export const chargesFor = async (userId: number): Promise<Charge[]> =>
  charges.filter((c) => c.userId === userId);
