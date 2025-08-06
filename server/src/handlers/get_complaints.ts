
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type Complaint } from '../schema';
import { desc } from 'drizzle-orm';

export const getComplaints = async (): Promise<Complaint[]> => {
  try {
    const results = await db.select()
      .from(complaintsTable)
      .orderBy(desc(complaintsTable.submitted_at))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch complaints:', error);
    throw error;
  }
};
