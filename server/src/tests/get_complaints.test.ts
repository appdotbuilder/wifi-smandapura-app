
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type CreateComplaintInput } from '../schema';
import { getComplaints } from '../handlers/get_complaints';

// Test complaint data
const testComplaint1: CreateComplaintInput = {
  class_type: '10A',
  complaint_type: 'slow_speed',
  location: 'library',
  description: 'Internet is very slow in the library',
  student_name: 'John Doe',
  student_contact: 'john@email.com'
};

const testComplaint2: CreateComplaintInput = {
  class_type: '11B',
  complaint_type: 'cannot_connect',
  location: 'classroom_building_1',
  description: 'Cannot connect to wifi at all',
  student_name: null,
  student_contact: null
};

describe('getComplaints', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no complaints exist', async () => {
    const result = await getComplaints();

    expect(result).toEqual([]);
  });

  it('should return all complaints', async () => {
    // Create test complaints
    await db.insert(complaintsTable)
      .values([
        {
          class_type: testComplaint1.class_type,
          complaint_type: testComplaint1.complaint_type,
          location: testComplaint1.location,
          description: testComplaint1.description,
          student_name: testComplaint1.student_name,
          student_contact: testComplaint1.student_contact
        },
        {
          class_type: testComplaint2.class_type,
          complaint_type: testComplaint2.complaint_type,
          location: testComplaint2.location,
          description: testComplaint2.description,
          student_name: testComplaint2.student_name,
          student_contact: testComplaint2.student_contact
        }
      ])
      .execute();

    const result = await getComplaints();

    expect(result).toHaveLength(2);
    
    // Verify complaint fields
    const complaint1 = result.find(c => c.class_type === '10A');
    expect(complaint1).toBeDefined();
    expect(complaint1!.complaint_type).toBe('slow_speed');
    expect(complaint1!.location).toBe('library');
    expect(complaint1!.description).toBe('Internet is very slow in the library');
    expect(complaint1!.student_name).toBe('John Doe');
    expect(complaint1!.student_contact).toBe('john@email.com');
    expect(complaint1!.status).toBe('pending'); // Default status
    expect(complaint1!.id).toBeDefined();
    expect(complaint1!.submitted_at).toBeInstanceOf(Date);
    expect(complaint1!.updated_at).toBeInstanceOf(Date);

    const complaint2 = result.find(c => c.class_type === '11B');
    expect(complaint2).toBeDefined();
    expect(complaint2!.complaint_type).toBe('cannot_connect');
    expect(complaint2!.location).toBe('classroom_building_1');
    expect(complaint2!.description).toBe('Cannot connect to wifi at all');
    expect(complaint2!.student_name).toBeNull();
    expect(complaint2!.student_contact).toBeNull();
    expect(complaint2!.status).toBe('pending');
  });

  it('should return complaints ordered by submitted_at descending', async () => {
    // Create complaints with slight delay to ensure different timestamps
    await db.insert(complaintsTable)
      .values({
        class_type: testComplaint1.class_type,
        complaint_type: testComplaint1.complaint_type,
        location: testComplaint1.location,
        description: 'First complaint',
        student_name: testComplaint1.student_name,
        student_contact: testComplaint1.student_contact
      })
      .execute();

    // Small delay to ensure different timestamp
    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(complaintsTable)
      .values({
        class_type: testComplaint2.class_type,
        complaint_type: testComplaint2.complaint_type,
        location: testComplaint2.location,
        description: 'Second complaint',
        student_name: testComplaint2.student_name,
        student_contact: testComplaint2.student_contact
      })
      .execute();

    const result = await getComplaints();

    expect(result).toHaveLength(2);
    
    // Most recent complaint should be first
    expect(result[0].description).toBe('Second complaint');
    expect(result[1].description).toBe('First complaint');
    
    // Verify ordering
    expect(result[0].submitted_at >= result[1].submitted_at).toBe(true);
  });
});
