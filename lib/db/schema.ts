import { pgTable, uuid, text, integer, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkId: text("clerk_id").notNull().unique(),
  email: text("email").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});


export const jobs = pgTable("jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  recruiterId: text("recruiter_id").notNull(),
  title: text("title").notNull(),
  department: text("department"),
  location: text("location"),
  jobType: text("job_type", { enum: ["full-time", "part-time", "contract", "internship"] }),
  experienceLevel: text("experience_level", { enum: ["entry", "mid", "senior", "lead", "executive"] }),
  salaryMin: text("salary_min"),
  salaryMax: text("salary_max"),
  description: text("description"),
  requirements: text("requirements"),
  skills: text("skills"), // JSON string array
  status: text("status", { enum: ["draft", "active", "expired", "closed"] }).default("draft").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const candidates = pgTable("candidates", {
  id: uuid("id").primaryKey().defaultRandom(),
  recruiterId: text("recruiter_id").notNull(), // Clerk user ID
  jobId: uuid("job_id").references(() => jobs.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  currentRole: text("current_role"),
  location: text("location"),
  experience: text("experience"),
  skills: text("skills"), // JSON string array
  resumeUrl: text("resume_url"),
  notes: text("notes"),
  status: text("status", {
    enum: ["queued", "calling", "screened", "scheduled", "rejected"],
  })
    .default("queued")
    .notNull(),
  invitedAt: timestamp("invited_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const screeningCalls = pgTable("screening_calls", {
  id: uuid("id").primaryKey().defaultRandom(),
  candidateId: uuid("candidate_id")
    .notNull()
    .references(() => candidates.id, { onDelete: "cascade" }),
  callStartedAt: timestamp("call_started_at"),
  callEndedAt: timestamp("call_ended_at"),
  durationSeconds: integer("duration_seconds"),
  transcript: text("transcript"),
  aiSummary: text("ai_summary"),
  communicationScore: integer("communication_score"),
  technicalScore: integer("technical_score"),
  cultureFitScore: integer("culture_fit_score"),
  overallScore: integer("overall_score"),
  status: text("status", { enum: ["in_progress", "completed", "failed"] })
    .default("in_progress")
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const recruiterSettings = pgTable("recruiter_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  recruiterId: text("recruiter_id").notNull().unique(),

  // Agent Profile
  companyName: text("company_name").default("").notNull(),
  aiAgentName: text("ai_agent_name").default("Alex").notNull(),
  aiTone: text("ai_tone", { enum: ["formal", "professional", "friendly"] }).default("professional").notNull(),

  // Interview Question Counts
  screeningQuestionCount: integer("screening_question_count").default(5).notNull(),
  techQuestionCount: integer("tech_question_count").default(7).notNull(),
  hrQuestionCount: integer("hr_question_count").default(6).notNull(),

  // Custom Prompts
  screeningPrompt: text("screening_prompt").default("").notNull(),
  techPrompt: text("tech_prompt").default("").notNull(),
  hrPrompt: text("hr_prompt").default("").notNull(),

  // Candidate Experience
  interviewLinkExpiryHours: integer("interview_link_expiry_hours").default(72).notNull(),
  allowRetake: text("allow_retake", { enum: ["yes", "no"] }).default("no").notNull(),

  // Notifications
  notifyOnCompletion: text("notify_on_completion", { enum: ["yes", "no"] }).default("yes").notNull(),
  notifyOnNewCandidate: text("notify_on_new_candidate", { enum: ["yes", "no"] }).default("no").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const interviewSchedules = pgTable("interview_schedules", {
  id: uuid("id").primaryKey().defaultRandom(),
  candidateId: uuid("candidate_id")
    .notNull()
    .references(() => candidates.id, { onDelete: "cascade" }),
  scheduledAt: timestamp("scheduled_at").notNull(),
  interviewerName: text("interviewer_name"),
  meetingLink: text("meeting_link"),
  status: text("status", {
    enum: ["pending", "confirmed", "cancelled", "completed"],
  })
    .default("pending")
    .notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
