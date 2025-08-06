
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type CreateComplaintInput } from '../schema';
import { createComplaint } from '../handlers/create_complaint';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: CreateComplaintInput = {
  class_type: '10A',
  complaint_type: 'slow_speed',
  location: 'library',
  description: 'WiFi is very slow in the library during study hours',
  student_name: 'John Doe',
  student_contact: 'john.doe@school.edu'
};

describe('createComplaint', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a complaint with all fields', async () => {
    const result = await createComplaint(testInput);

    // Basic field validation
    expect(result.class_type).toEqual('10A');
    expect(result.complaint_type).toEqual('slow_speed');
    expect(result.location).toEqual('library');
    expect(result.description).toEqual('WiFi is very slow in the library during study hours');
    expect(result.student_name).toEqual('John Doe');
    expect(result.student_contact).toEqual('john.doe@school.edu');
    expect(result.status).toEqual('pending');
    expect(result.admin_notes).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.submitted_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a complaint with minimal required fields', async () => {
    const minimalInput: CreateComplaintInput = {
      class_type: '11B',
      complaint_type: 'cannot_connect',
      location: 'classroom_building_1',
      description: 'Cannot connect to WiFi network'
    };

    const result = await createComplaint(minimalInput);

    expect(result.class_type).toEqual('11B');
    expect(result.complaint_type).toEqual('cannot_connect');
    expect(result.location).toEqual('classroom_building_1');
    expect(result.description).toEqual('Cannot connect to WiFi network');
    expect(result.student_name).toBeNull();
    expect(result.student_contact).toBeNull();
    expect(result.status).toEqual('pending');
    expect(result.admin_notes).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.submitted_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save complaint to database', async () => {
    const result = await createComplaint(testInput);

    // Query using proper drizzle syntax
    const complaints = await db.select()
      .from(complaintsTable)
      .where(eq(complaintsTable.id, result.id))
      .execute();

    expect(complaints).toHaveLength(1);
    expect(complaints[0].class_type).toEqual('10A');
    expect(complaints[0].complaint_type).toEqual('slow_speed');
    expect(complaints[0].location).toEqual('library');
    expect(complaints[0].description).toEqual('WiFi is very slow in the library during study hours');
    expect(complaints[0].student_name).toEqual('John Doe');
    expect(complaints[0].student_contact).toEqual('john.doe@school.edu');
    expect(complaints[0].status).toEqual('pending');
    expect(complaints[0].admin_notes).toBeNull();
    expect(complaints[0].submitted_at).toBeInstanceOf(Date);
    expect(complaints[0].updated_at).toBeInstanceOf(Date);
  });

  it('should set default status to pending', async () => {
    const result = await createComplaint(testInput);

    expect(result.status).toEqual('pending');
    
    // Verify in database as well
    const complaints = await db.select()
      .from(complaintsTable)
      .where(eq(complaintsTable.id, result.id))
      .execute();

    expect(complaints[0].status).toEqual('pending');
  });

  it('should handle null student information correctly', async () => {
    const inputWithNulls: CreateComplaintInput = {
      class_type: '12A',
      complaint_type: 'frequent_disconnection',
      location: 'cafeteria',
      description: 'Connection keeps dropping every few minutes',
      student_name: null,
      student_contact: null
    };

    const result = await createComplaint(inputWithNulls);

    expect(result.student_name).toBeNull();
    expect(result.student_contact).toBeNull();
    
    // Verify in database
    const complaints = await db.select()
      .from(complaintsTable)
      .where(eq(complaintsTable.id, result.id))
      .execute();

    expect(complaints[0].student_name).toBeNull();
    expect(complaints[0].student_contact).toBeNull();
  });
});
