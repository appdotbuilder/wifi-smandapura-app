
import { db } from '../db';
import { surveysTable } from '../db/schema';
import { type Survey } from '../schema';
import { desc } from 'drizzle-orm';

export const getSurveys = async (): Promise<Survey[]> => {
  try {
    // Fetch all surveys ordered by submission date (newest first)
    const results = await db.select()
      .from(surveysTable)
      .orderBy(desc(surveysTable.submitted_at))
      .execute();

    // Return surveys with proper type conversion - no numeric fields to convert
    return results;
  } catch (error) {
    console.error('Survey retrieval failed:', error);
    throw error;
  }
};
