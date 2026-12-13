import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();
crons.daily("expire old analytics", { hourUTC: 9, minuteUTC: 0 }, internal.analytics.expire, {});
export default crons;
