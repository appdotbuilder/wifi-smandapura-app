
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type CreateComplaintInput, type Complaint } from '../schema';

export const createComplaint = async (input: CreateComplaintInput): Promise<Complaint> => {
  try {
    // Insert complaint record
    const result = await db.insert(complaintsTable)
      .values({
        class_type: input.class_type,
        complaint_type: input.complaint_type,
        location: input.location,
        description: input.description,
        student_name: input.student_name || null,
        student_contact: input.student_contact || null,
        status: 'pending' // Set initial status to pending
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Complaint creation failed:', error);
    throw error;
  }
};
