import { rateLimit } from "express-rate-limit";

const limiter = (windowMs: number, limit: number) =>
  rateLimit({ windowMs, limit, standardHeaders: "draft-8", legacyHeaders: false, message: { error: { message: "Too many requests. Please wait a few minutes and try again." } } });

export const apiLimiter = () => limiter(60_000, 120);
export const chatLimiter = () => limiter(10 * 60_000, 20);
export const contactLimiter = () => limiter(15 * 60_000, 5);
