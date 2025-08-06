
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type UpdateComplaintInput, type Complaint } from '../schema';
import { eq } from 'drizzle-orm';

export const updateComplaint = async (input: UpdateComplaintInput): Promise<Complaint> => {
  try {
    // First check if complaint exists
    const existingComplaint = await db.select()
      .from(complaintsTable)
      .where(eq(complaintsTable.id, input.id))
      .execute();

    if (existingComplaint.length === 0) {
      throw new Error(`Complaint with id ${input.id} not found`);
    }

    // Build update object dynamically based on provided fields
    const updateData: any = {
      updated_at: new Date()
    };

    if (input.status !== undefined) {
      updateData.status = input.status;
    }

    if (input.admin_notes !== undefined) {
      updateData.admin_notes = input.admin_notes;
    }

    // Update complaint record
    const result = await db.update(complaintsTable)
      .set(updateData)
      .where(eq(complaintsTable.id, input.id))
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Complaint update failed:', error);
    throw error;
  }
};
