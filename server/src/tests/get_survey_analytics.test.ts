
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { surveysTable } from '../db/schema';
import { type CreateSurveyInput } from '../schema';
import { getSurveyAnalytics } from '../handlers/get_survey_analytics';

// Test survey inputs
const testSurvey1: CreateSurveyInput = {
  class_type: '10A',
  speed_rating: 4,
  stability_rating: 3,
  usable_during_lessons: true,
  general_suggestions: 'Good connection'
};

const testSurvey2: CreateSurveyInput = {
  class_type: '10B',
  speed_rating: 2,
  stability_rating: 5,
  usable_during_lessons: false,
  general_suggestions: 'Needs improvement'
};

const testSurvey3: CreateSurveyInput = {
  class_type: '10A',
  speed_rating: 5,
  stability_rating: 4,
  usable_during_lessons: true,
  general_suggestions: null
};

describe('getSurveyAnalytics', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty analytics when no surveys exist', async () => {
    const result = await getSurveyAnalytics();

    expect(result.total_responses).toEqual(0);
    expect(result.average_speed_rating).toEqual(0);
    expect(result.average_stability_rating).toEqual(0);
    expect(result.usable_during_lessons_percentage).toEqual(0);
    expect(result.responses_by_class).toEqual({});
  });

  it('should calculate analytics correctly with survey data', async () => {
    // Create test surveys
    await db.insert(surveysTable).values([
      {
        class_type: testSurvey1.class_type,
        speed_rating: testSurvey1.speed_rating,
        stability_rating: testSurvey1.stability_rating,
        usable_during_lessons: testSurvey1.usable_during_lessons,
        general_suggestions: testSurvey1.general_suggestions
      },
      {
        class_type: testSurvey2.class_type,
        speed_rating: testSurvey2.speed_rating,
        stability_rating: testSurvey2.stability_rating,
        usable_during_lessons: testSurvey2.usable_during_lessons,
        general_suggestions: testSurvey2.general_suggestions
      },
      {
        class_type: testSurvey3.class_type,
        speed_rating: testSurvey3.speed_rating,
        stability_rating: testSurvey3.stability_rating,
        usable_during_lessons: testSurvey3.usable_during_lessons,
        general_suggestions: testSurvey3.general_suggestions
      }
    ]).execute();

    const result = await getSurveyAnalytics();

    // Check total responses
    expect(result.total_responses).toEqual(3);

    // Check average ratings (4+2+5)/3 = 3.67, (3+5+4)/3 = 4.0
    expect(result.average_speed_rating).toBeCloseTo(3.67, 2);
    expect(result.average_stability_rating).toBeCloseTo(4.0, 2);

    // Check usable during lessons percentage (2 out of 3 = 66.67%)
    expect(result.usable_during_lessons_percentage).toBeCloseTo(66.67, 2);

    // Check responses by class
    expect(result.responses_by_class['10A']).toEqual(2);
    expect(result.responses_by_class['10B']).toEqual(1);
  });

  it('should handle single survey correctly', async () => {
    // Create single test survey
    await db.insert(surveysTable).values({
      class_type: testSurvey1.class_type,
      speed_rating: testSurvey1.speed_rating,
      stability_rating: testSurvey1.stability_rating,
      usable_during_lessons: testSurvey1.usable_during_lessons,
      general_suggestions: testSurvey1.general_suggestions
    }).execute();

    const result = await getSurveyAnalytics();

    expect(result.total_responses).toEqual(1);
    expect(result.average_speed_rating).toEqual(4);
    expect(result.average_stability_rating).toEqual(3);
    expect(result.usable_during_lessons_percentage).toEqual(100);
    expect(result.responses_by_class['10A']).toEqual(1);
    expect(Object.keys(result.responses_by_class)).toHaveLength(1);
  });

  it('should handle all surveys with usable_during_lessons false', async () => {
    // Create surveys with usable_during_lessons false
    await db.insert(surveysTable).values([
      {
        class_type: '11A',
        speed_rating: 1,
        stability_rating: 1,
        usable_during_lessons: false,
        general_suggestions: 'Poor connection'
      },
      {
        class_type: '11B',
        speed_rating: 2,
        stability_rating: 2,
        usable_during_lessons: false,
        general_suggestions: 'Very slow'
      }
    ]).execute();

    const result = await getSurveyAnalytics();

    expect(result.total_responses).toEqual(2);
    expect(result.average_speed_rating).toEqual(1.5);
    expect(result.average_stability_rating).toEqual(1.5);
    expect(result.usable_during_lessons_percentage).toEqual(0);
    expect(result.responses_by_class['11A']).toEqual(1);
    expect(result.responses_by_class['11B']).toEqual(1);
  });
});
