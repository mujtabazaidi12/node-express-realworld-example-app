import { priceFor } from '../../app/routes/payments/payment.service';

describe('PaymentService', () => {
  describe('priceFor', () => {
    test('monthly plan without coupon', () => {
      expect(priceFor('monthly')).toBe(499);
    });

    test('yearly plan with a 15 percent coupon is rounded to the nearest cent', () => {
      // 4990 * 0.85 = 4241.5 -> 4242
      expect(priceFor('yearly', 15)).toBe(4242);
    });

    test('rejects a coupon above 100 percent', () => {
      expect(() => priceFor('monthly', 120)).toThrowError();
    });
  });
});
