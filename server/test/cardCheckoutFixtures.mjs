import { CardCheckout } from '../src/models/CardCheckout.js';

export const retryKey = '79efe375-1935-419f-a4b0-88d83f95fbc2';

export function mockCardClaims() {
  const original = { create: CardCheckout.create, deleteOne: CardCheckout.deleteOne, findById: CardCheckout.findById };
  const claims = new Map();
  CardCheckout.create = async claim => {
    if (claims.has(claim._id)) throw Object.assign(new Error('duplicate claim'), { code: 11000 });
    claims.set(claim._id, { ...claim, createdAt: new Date() });
  };
  CardCheckout.findById = async id => claims.get(id);
  CardCheckout.deleteOne = async ({ _id, lease }) => {
    if (claims.get(_id)?.lease === lease) claims.delete(_id);
  };
  return () => Object.assign(CardCheckout, original);
}
