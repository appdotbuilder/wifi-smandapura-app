
import { db } from '../db';
import { surveysTable } from '../db/schema';
import { type CreateSurveyInput, type Survey } from '../schema';

export const createSurvey = async (input: CreateSurveyInput): Promise<Survey> => {
  try {
    // Insert survey record
    const result = await db.insert(surveysTable)
      .values({
        class_type: input.class_type,
        speed_rating: input.speed_rating,
        stability_rating: input.stability_rating,
        usable_during_lessons: input.usable_during_lessons,
        general_suggestions: input.general_suggestions || null
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('Survey creation failed:', error);
    throw error;
  }
};
