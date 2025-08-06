
import { serial, text, pgTable, timestamp, integer, boolean, pgEnum } from 'drizzle-orm/pg-core';

// Define enums
export const classTypeEnum = pgEnum('class_type', [
  '10A', '10B', '10C', '10D', '10E',
  '11A', '11B', '11C', '11D', '11E', '11F',
  '12A', '12B', '12C', '12D', '12E', '12F'
]);

export const complaintTypeEnum = pgEnum('complaint_type', [
  'slow_speed',
  'connection_unstable',
  'cannot_connect',
  'frequent_disconnection',
  'authentication_failed',
  'other'
]);

export const complaintStatusEnum = pgEnum('complaint_status', [
  'pending',
  'in_progress',
  'resolved',
  'closed'
]);

export const issueLocationEnum = pgEnum('issue_location', [
  'classroom_building_1',
  'classroom_building_2',
  'library',
  'laboratory',
  'cafeteria',
  'auditorium',
  'sports_hall',
  'outdoor_area',
  'other'
]);

// Wifi credentials table
export const wifiCredentialsTable = pgTable('wifi_credentials', {
  id: serial('id').primaryKey(),
  class_type: classTypeEnum('class_type').notNull().unique(),
  username: text('username').notNull(),
  password: text('password').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Survey responses table
export const surveysTable = pgTable('surveys', {
  id: serial('id').primaryKey(),
  class_type: classTypeEnum('class_type').notNull(),
  speed_rating: integer('speed_rating').notNull(),
  stability_rating: integer('stability_rating').notNull(),
  usable_during_lessons: boolean('usable_during_lessons').notNull(),
  general_suggestions: text('general_suggestions'),
  submitted_at: timestamp('submitted_at').defaultNow().notNull()
});

// Complaints table
export const complaintsTable = pgTable('complaints', {
  id: serial('id').primaryKey(),
  class_type: classTypeEnum('class_type').notNull(),
  complaint_type: complaintTypeEnum('complaint_type').notNull(),
  location: issueLocationEnum('location').notNull(),
  description: text('description').notNull(),
  student_name: text('student_name'),
  student_contact: text('student_contact'),
  status: complaintStatusEnum('status').notNull().default('pending'),
  admin_notes: text('admin_notes'),
  submitted_at: timestamp('submitted_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// TypeScript types for the tables
export type WifiCredentials = typeof wifiCredentialsTable.$inferSelect;
export type NewWifiCredentials = typeof wifiCredentialsTable.$inferInsert;

export type Survey = typeof surveysTable.$inferSelect;
export type NewSurvey = typeof surveysTable.$inferInsert;

export type Complaint = typeof complaintsTable.$inferSelect;
export type NewComplaint = typeof complaintsTable.$inferInsert;

// Export all tables for proper query building
export const tables = {
  wifiCredentials: wifiCredentialsTable,
  surveys: surveysTable,
  complaints: complaintsTable
};
