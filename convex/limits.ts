import { HOUR, MINUTE, RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";

/** Ceilings on the functions anyone on the internet can call. The per-key
 *  limits stop one caller; the global ones hold when the keys are made up. */
export const limiter = new RateLimiter(components.rateLimiter, {
  signupPerEmail: { kind: "token bucket", rate: 5, period: HOUR },
  signupGlobal: { kind: "token bucket", rate: 120, period: MINUTE, capacity: 240 },
  eventsPerVisitor: { kind: "token bucket", rate: 90, period: MINUTE, capacity: 120 },
  eventsGlobal: { kind: "token bucket", rate: 3000, period: MINUTE, shards: 4 },
  consentPerVisitor: { kind: "token bucket", rate: 20, period: HOUR },
});
