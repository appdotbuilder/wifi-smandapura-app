
import { z } from 'zod';

// Enums
export const classTypeEnum = z.enum([
  '10A', '10B', '10C', '10D', '10E',
  '11A', '11B', '11C', '11D', '11E', '11F',
  '12A', '12B', '12C', '12D', '12E', '12F'
]);

export const complaintTypeEnum = z.enum([
  'slow_speed',
  'connection_unstable',
  'cannot_connect',
  'frequent_disconnection',
  'authentication_failed',
  'other'
]);

export const complaintStatusEnum = z.enum([
  'pending',
  'in_progress',
  'resolved',
  'closed'
]);

export const issueLocationEnum = z.enum([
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

// Wifi Credentials Schema
export const wifiCredentialsSchema = z.object({
  id: z.number(),
  class_type: classTypeEnum,
  username: z.string(),
  password: z.string(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type WifiCredentials = z.infer<typeof wifiCredentialsSchema>;

// Survey Schema
export const surveySchema = z.object({
  id: z.number(),
  class_type: classTypeEnum,
  speed_rating: z.number().int().min(1).max(5),
  stability_rating: z.number().int().min(1).max(5),
  usable_during_lessons: z.boolean(),
  general_suggestions: z.string().nullable(),
  submitted_at: z.coerce.date()
});

export type Survey = z.infer<typeof surveySchema>;

// Survey Input Schema
export const createSurveyInputSchema = z.object({
  class_type: classTypeEnum,
  speed_rating: z.number().int().min(1).max(5),
  stability_rating: z.number().int().min(1).max(5),
  usable_during_lessons: z.boolean(),
  general_suggestions: z.string().nullable().optional()
});

export type CreateSurveyInput = z.infer<typeof createSurveyInputSchema>;

// Complaint Schema
export const complaintSchema = z.object({
  id: z.number(),
  class_type: classTypeEnum,
  complaint_type: complaintTypeEnum,
  location: issueLocationEnum,
  description: z.string(),
  student_name: z.string().nullable(),
  student_contact: z.string().nullable(),
  status: complaintStatusEnum,
  admin_notes: z.string().nullable(),
  submitted_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Complaint = z.infer<typeof complaintSchema>;

// Create Complaint Input Schema
export const createComplaintInputSchema = z.object({
  class_type: classTypeEnum,
  complaint_type: complaintTypeEnum,
  location: issueLocationEnum,
  description: z.string().min(1, "Description is required"),
  student_name: z.string().nullable().optional(),
  student_contact: z.string().nullable().optional()
});

export type CreateComplaintInput = z.infer<typeof createComplaintInputSchema>;

// Update Complaint Input Schema (for admin)
export const updateComplaintInputSchema = z.object({
  id: z.number(),
  status: complaintStatusEnum.optional(),
  admin_notes: z.string().nullable().optional()
});

export type UpdateComplaintInput = z.infer<typeof updateComplaintInputSchema>;

// Get Wifi Credentials Input Schema
export const getWifiCredentialsInputSchema = z.object({
  class_type: classTypeEnum
});

export type GetWifiCredentialsInput = z.infer<typeof getWifiCredentialsInputSchema>;

// Survey Analytics Schema
export const surveyAnalyticsSchema = z.object({
  total_responses: z.number(),
  average_speed_rating: z.number(),
  average_stability_rating: z.number(),
  usable_during_lessons_percentage: z.number(),
  responses_by_class: z.record(classTypeEnum, z.number())
});

export type SurveyAnalytics = z.infer<typeof surveyAnalyticsSchema>;

// Complaint Analytics Schema
export const complaintAnalyticsSchema = z.object({
  total_complaints: z.number(),
  complaints_by_status: z.record(complaintStatusEnum, z.number()),
  complaints_by_type: z.record(complaintTypeEnum, z.number()),
  complaints_by_location: z.record(issueLocationEnum, z.number()),
  recent_complaints: z.array(complaintSchema)
});

export type ComplaintAnalytics = z.infer<typeof complaintAnalyticsSchema>;
