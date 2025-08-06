
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { surveysTable } from '../db/schema';
import { type CreateSurveyInput } from '../schema';
import { createSurvey } from '../handlers/create_survey';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateSurveyInput = {
  class_type: '10A',
  speed_rating: 4,
  stability_rating: 3,
  usable_during_lessons: true,
  general_suggestions: 'WiFi works well in most areas'
};

describe('createSurvey', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a survey with all fields', async () => {
    const result = await createSurvey(testInput);

    // Basic field validation
    expect(result.class_type).toEqual('10A');
    expect(result.speed_rating).toEqual(4);
    expect(result.stability_rating).toEqual(3);
    expect(result.usable_during_lessons).toEqual(true);
    expect(result.general_suggestions).toEqual('WiFi works well in most areas');
    expect(result.id).toBeDefined();
    expect(result.submitted_at).toBeInstanceOf(Date);
  });

  it('should create a survey with null general_suggestions', async () => {
    const inputWithoutSuggestions: CreateSurveyInput = {
      class_type: '11B',
      speed_rating: 2,
      stability_rating: 1,
      usable_during_lessons: false
    };

    const result = await createSurvey(inputWithoutSuggestions);

    expect(result.class_type).toEqual('11B');
    expect(result.speed_rating).toEqual(2);
    expect(result.stability_rating).toEqual(1);
    expect(result.usable_during_lessons).toEqual(false);
    expect(result.general_suggestions).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.submitted_at).toBeInstanceOf(Date);
  });

  it('should save survey to database', async () => {
    const result = await createSurvey(testInput);

    // Query using proper drizzle syntax
    const surveys = await db.select()
      .from(surveysTable)
      .where(eq(surveysTable.id, result.id))
      .execute();

    expect(surveys).toHaveLength(1);
    expect(surveys[0].class_type).toEqual('10A');
    expect(surveys[0].speed_rating).toEqual(4);
    expect(surveys[0].stability_rating).toEqual(3);
    expect(surveys[0].usable_during_lessons).toEqual(true);
    expect(surveys[0].general_suggestions).toEqual('WiFi works well in most areas');
    expect(surveys[0].submitted_at).toBeInstanceOf(Date);
  });

  it('should handle different class types and ratings', async () => {
    const testCases = [
      {
        class_type: '12F' as const,
        speed_rating: 5,
        stability_rating: 5,
        usable_during_lessons: true,
        general_suggestions: 'Excellent connection'
      },
      {
        class_type: '10C' as const,
        speed_rating: 1,
        stability_rating: 2,
        usable_during_lessons: false,
        general_suggestions: 'Very slow and unreliable'
      }
    ];

    for (const testCase of testCases) {
      const result = await createSurvey(testCase);
      
      expect(result.class_type).toEqual(testCase.class_type);
      expect(result.speed_rating).toEqual(testCase.speed_rating);
      expect(result.stability_rating).toEqual(testCase.stability_rating);
      expect(result.usable_during_lessons).toEqual(testCase.usable_during_lessons);
      expect(result.general_suggestions).toEqual(testCase.general_suggestions);
    }
  });

  it('should create multiple surveys from the same class', async () => {
    const survey1 = await createSurvey({
      class_type: '11A',
      speed_rating: 3,
      stability_rating: 4,
      usable_during_lessons: true
    });

    const survey2 = await createSurvey({
      class_type: '11A',
      speed_rating: 2,
      stability_rating: 3,
      usable_during_lessons: false,
      general_suggestions: 'Connection drops frequently'
    });

    expect(survey1.id).not.toEqual(survey2.id);
    expect(survey1.class_type).toEqual(survey2.class_type);
    expect(survey1.speed_rating).not.toEqual(survey2.speed_rating);
    expect(survey1.stability_rating).not.toEqual(survey2.stability_rating);
    expect(survey1.usable_during_lessons).not.toEqual(survey2.usable_during_lessons);
  });
});
