
import { db } from '../db';
import { surveysTable } from '../db/schema';
import { type SurveyAnalytics } from '../schema';
import { sql, count, avg } from 'drizzle-orm';

export async function getSurveyAnalytics(): Promise<SurveyAnalytics> {
  try {
    // Get total response count
    const totalResponsesResult = await db.select({ 
      count: count(surveysTable.id) 
    })
    .from(surveysTable)
    .execute();

    const totalResponses = totalResponsesResult[0]?.count || 0;

    if (totalResponses === 0) {
      return {
        total_responses: 0,
        average_speed_rating: 0,
        average_stability_rating: 0,
        usable_during_lessons_percentage: 0,
        responses_by_class: {}
      };
    }

    // Get average ratings
    const averagesResult = await db.select({
      avg_speed: avg(surveysTable.speed_rating),
      avg_stability: avg(surveysTable.stability_rating)
    })
    .from(surveysTable)
    .execute();

    const avgSpeed = averagesResult[0]?.avg_speed ? parseFloat(averagesResult[0].avg_speed) : 0;
    const avgStability = averagesResult[0]?.avg_stability ? parseFloat(averagesResult[0].avg_stability) : 0;

    // Get usable during lessons percentage
    const usableCountResult = await db.select({
      usable_count: count(surveysTable.id)
    })
    .from(surveysTable)
    .where(sql`${surveysTable.usable_during_lessons} = true`)
    .execute();

    const usableCount = usableCountResult[0]?.usable_count || 0;
    const usablePercentage = totalResponses > 0 ? (usableCount / totalResponses) * 100 : 0;

    // Get responses by class
    const classCounts = await db.select({
      class_type: surveysTable.class_type,
      count: count(surveysTable.id)
    })
    .from(surveysTable)
    .groupBy(surveysTable.class_type)
    .execute();

    const responsesByClass: Record<string, number> = {};
    classCounts.forEach(row => {
      responsesByClass[row.class_type] = row.count;
    });

    return {
      total_responses: totalResponses,
      average_speed_rating: Math.round(avgSpeed * 100) / 100, // Round to 2 decimal places
      average_stability_rating: Math.round(avgStability * 100) / 100, // Round to 2 decimal places
      usable_during_lessons_percentage: Math.round(usablePercentage * 100) / 100, // Round to 2 decimal places
      responses_by_class: responsesByClass
    };
  } catch (error) {
    console.error('Survey analytics calculation failed:', error);
    throw error;
  }
}
