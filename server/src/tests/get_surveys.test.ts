
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { surveysTable } from '../db/schema';
import { type CreateSurveyInput } from '../schema';
import { getSurveys } from '../handlers/get_surveys';

// Test survey inputs
const testSurveys: CreateSurveyInput[] = [
  {
    class_type: '10A',
    speed_rating: 4,
    stability_rating: 5,
    usable_during_lessons: true,
    general_suggestions: 'Works great in our classroom'
  },
  {
    class_type: '11B',
    speed_rating: 2,
    stability_rating: 3,
    usable_during_lessons: false,
    general_suggestions: 'Connection drops frequently'
  },
  {
    class_type: '12C',
    speed_rating: 5,
    stability_rating: 4,
    usable_during_lessons: true,
    general_suggestions: null
  }
];

describe('getSurveys', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no surveys exist', async () => {
    const result = await getSurveys();
    expect(result).toEqual([]);
  });

  it('should return all surveys', async () => {
    // Create test surveys
    await db.insert(surveysTable)
      .values(testSurveys)
      .execute();

    const result = await getSurveys();

    expect(result).toHaveLength(3);
    
    // Check survey data structure
    result.forEach(survey => {
      expect(survey.id).toBeDefined();
      expect(survey.class_type).toBeDefined();
      expect(survey.speed_rating).toBeNumber();
      expect(survey.stability_rating).toBeNumber();
      expect(survey.usable_during_lessons).toBeBoolean();
      expect(survey.submitted_at).toBeInstanceOf(Date);
    });

    // Verify specific survey data
    const classTypes = result.map(s => s.class_type);
    expect(classTypes).toContain('10A');
    expect(classTypes).toContain('11B');
    expect(classTypes).toContain('12C');
  });

  it('should return surveys ordered by submission date (newest first)', async () => {
    // Create surveys with slight delay to ensure different timestamps
    await db.insert(surveysTable)
      .values([testSurveys[0]])
      .execute();

    // Small delay to ensure different timestamp
    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(surveysTable)
      .values([testSurveys[1]])
      .execute();

    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(surveysTable)
      .values([testSurveys[2]])
      .execute();

    const result = await getSurveys();

    expect(result).toHaveLength(3);
    
    // Verify ordering - newest first
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].submitted_at.getTime()).toBeGreaterThanOrEqual(
        result[i + 1].submitted_at.getTime()
      );
    }

    // The last inserted survey (12C) should be first
    expect(result[0].class_type).toEqual('12C');
  });

  it('should handle surveys with null suggestions', async () => {
    await db.insert(surveysTable)
      .values([{
        class_type: '10D',
        speed_rating: 3,
        stability_rating: 3,
        usable_during_lessons: true,
        general_suggestions: null
      }])
      .execute();

    const result = await getSurveys();

    expect(result).toHaveLength(1);
    expect(result[0].general_suggestions).toBeNull();
    expect(result[0].class_type).toEqual('10D');
  });
});
