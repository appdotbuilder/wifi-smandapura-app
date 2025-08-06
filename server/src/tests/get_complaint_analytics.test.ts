
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type CreateComplaintInput } from '../schema';
import { getComplaintAnalytics } from '../handlers/get_complaint_analytics';

const testComplaint1: CreateComplaintInput = {
  class_type: '10A',
  complaint_type: 'slow_speed',
  location: 'library',
  description: 'Internet is very slow in the library',
  student_name: 'John Doe',
  student_contact: 'john@example.com'
};

const testComplaint2: CreateComplaintInput = {
  class_type: '11B',
  complaint_type: 'cannot_connect',
  location: 'classroom_building_1',
  description: 'Cannot connect to wifi at all',
  student_name: 'Jane Smith',
  student_contact: 'jane@example.com'
};

const testComplaint3: CreateComplaintInput = {
  class_type: '12A',
  complaint_type: 'slow_speed',
  location: 'cafeteria',
  description: 'Slow connection in cafeteria',
  student_name: null,
  student_contact: null
};

describe('getComplaintAnalytics', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty analytics when no complaints exist', async () => {
    const result = await getComplaintAnalytics();

    expect(result.total_complaints).toEqual(0);
    expect(result.complaints_by_status.pending).toEqual(0);
    expect(result.complaints_by_status.in_progress).toEqual(0);
    expect(result.complaints_by_status.resolved).toEqual(0);
    expect(result.complaints_by_status.closed).toEqual(0);
    expect(result.complaints_by_type.slow_speed).toEqual(0);
    expect(result.complaints_by_location.library).toEqual(0);
    expect(result.recent_complaints).toHaveLength(0);
  });

  it('should calculate analytics correctly with multiple complaints', async () => {
    // Create test complaints
    await db.insert(complaintsTable).values([
      {
        class_type: testComplaint1.class_type,
        complaint_type: testComplaint1.complaint_type,
        location: testComplaint1.location,
        description: testComplaint1.description,
        student_name: testComplaint1.student_name,
        student_contact: testComplaint1.student_contact,
        status: 'pending'
      },
      {
        class_type: testComplaint2.class_type,
        complaint_type: testComplaint2.complaint_type,
        location: testComplaint2.location,
        description: testComplaint2.description,
        student_name: testComplaint2.student_name,
        student_contact: testComplaint2.student_contact,
        status: 'in_progress'
      },
      {
        class_type: testComplaint3.class_type,
        complaint_type: testComplaint3.complaint_type,
        location: testComplaint3.location,
        description: testComplaint3.description,
        student_name: testComplaint3.student_name,
        student_contact: testComplaint3.student_contact,
        status: 'resolved'
      }
    ]).execute();

    const result = await getComplaintAnalytics();

    // Check total complaints
    expect(result.total_complaints).toEqual(3);

    // Check status breakdown
    expect(result.complaints_by_status.pending).toEqual(1);
    expect(result.complaints_by_status.in_progress).toEqual(1);
    expect(result.complaints_by_status.resolved).toEqual(1);
    expect(result.complaints_by_status.closed).toEqual(0);

    // Check type breakdown
    expect(result.complaints_by_type.slow_speed).toEqual(2);
    expect(result.complaints_by_type.cannot_connect).toEqual(1);
    expect(result.complaints_by_type.connection_unstable).toEqual(0);

    // Check location breakdown
    expect(result.complaints_by_location.library).toEqual(1);
    expect(result.complaints_by_location.classroom_building_1).toEqual(1);
    expect(result.complaints_by_location.cafeteria).toEqual(1);
    expect(result.complaints_by_location.laboratory).toEqual(0);

    // Check recent complaints
    expect(result.recent_complaints).toHaveLength(3);
    expect(result.recent_complaints[0].description).toBeDefined();
    expect(result.recent_complaints[0].submitted_at).toBeInstanceOf(Date);
  });

  it('should limit recent complaints to 10 items', async () => {
    // Create 12 test complaints
    const complaints = [];
    for (let i = 0; i < 12; i++) {
      complaints.push({
        class_type: '10A' as const,
        complaint_type: 'slow_speed' as const,
        location: 'library' as const,
        description: `Test complaint ${i}`,
        student_name: `Student ${i}`,
        student_contact: `student${i}@example.com`,
        status: 'pending' as const
      });
    }

    await db.insert(complaintsTable).values(complaints).execute();

    const result = await getComplaintAnalytics();

    expect(result.total_complaints).toEqual(12);
    expect(result.recent_complaints).toHaveLength(10);
    
    // Verify recent complaints are ordered by submitted_at descending
    for (let i = 0; i < 9; i++) {
      expect(result.recent_complaints[i].submitted_at >= result.recent_complaints[i + 1].submitted_at).toBe(true);
    }
  });

  it('should handle mixed status types correctly', async () => {
    // Create complaints with different statuses
    await db.insert(complaintsTable).values([
      {
        class_type: '10A',
        complaint_type: 'slow_speed',
        location: 'library',
        description: 'Test 1',
        student_name: 'Student 1',
        student_contact: 'student1@example.com',
        status: 'pending'
      },
      {
        class_type: '10B',
        complaint_type: 'cannot_connect',
        location: 'cafeteria',
        description: 'Test 2',
        student_name: 'Student 2',
        student_contact: 'student2@example.com',
        status: 'pending'
      },
      {
        class_type: '11A',
        complaint_type: 'connection_unstable',
        location: 'laboratory',
        description: 'Test 3',
        student_name: 'Student 3',
        student_contact: 'student3@example.com',
        status: 'closed'
      }
    ]).execute();

    const result = await getComplaintAnalytics();

    expect(result.total_complaints).toEqual(3);
    expect(result.complaints_by_status.pending).toEqual(2);
    expect(result.complaints_by_status.closed).toEqual(1);
    expect(result.complaints_by_type.slow_speed).toEqual(1);
    expect(result.complaints_by_type.cannot_connect).toEqual(1);
    expect(result.complaints_by_type.connection_unstable).toEqual(1);
  });
});
