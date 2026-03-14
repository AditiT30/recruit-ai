import { relations } from "drizzle-orm";
import { jobs, candidates, screeningCalls, interviewSchedules, recruiterSettings, users } from "./schema";

export const jobsRelations = relations(jobs, ({ many }) => ({
  candidates: many(candidates),
}));

export const candidatesRelations = relations(candidates, ({ one, many }) => ({
  job: one(jobs, {
    fields: [candidates.jobId],
    references: [jobs.id],
  }),
  screeningCalls: many(screeningCalls),
  interviewSchedules: many(interviewSchedules),
}));

export const screeningCallsRelations = relations(screeningCalls, ({ one }) => ({
  candidate: one(candidates, {
    fields: [screeningCalls.candidateId],
    references: [candidates.id],
  }),
}));

export const interviewSchedulesRelations = relations(interviewSchedules, ({ one }) => ({
  candidate: one(candidates, {
    fields: [interviewSchedules.candidateId],
    references: [candidates.id],
  }),
}));

export const recruiterSettingsRelations = relations(recruiterSettings, ({ one }) => ({
  user: one(users, {
    fields: [recruiterSettings.recruiterId],
    references: [users.clerkId],
  }),
}));
