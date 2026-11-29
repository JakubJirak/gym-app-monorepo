import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Data retention: expired sessions, verification records and old sent emails (see maintenance.ts).
crons.daily("daily data cleanup", { hourUTC: 2, minuteUTC: 0 }, internal.maintenance.dailyCleanup);

export default crons;
