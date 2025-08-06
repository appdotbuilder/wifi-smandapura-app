
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type CreateComplaintInput, type UpdateComplaintInput } from '../schema';
import { updateComplaint } from '../handlers/update_complaint';
import { eq } from 'drizzle-orm';

// Test input for creating initial complaint
const testComplaintInput: CreateComplaintInput = {
  class_type: '10A',
  complaint_type: 'slow_speed',
  location: 'classroom_building_1',
  description: 'Internet is very slow in our classroom',
  student_name: 'John Doe',
  student_contact: 'john@example.com'
};

describe('updateComplaint', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should update complaint status', async () => {
    // Create initial complaint
    const createResult = await db.insert(complaintsTable)
      .values({
        class_type: testComplaintInput.class_type,
        complaint_type: testComplaintInput.complaint_type,
        location: testComplaintInput.location,
        description: testComplaintInput.description,
        student_name: testComplaintInput.student_name,
        student_contact: testComplaintInput.student_contact
      })
      .returning()
      .execute();

    const complaintId = createResult[0].id;

    const updateInput: UpdateComplaintInput = {
      id: complaintId,
      status: 'in_progress'
    };

    const result = await updateComplaint(updateInput);

    // Verify returned data
    expect(result.id).toEqual(complaintId);
    expect(result.status).toEqual('in_progress');
    expect(result.class_type).toEqual('10A');
    expect(result.complaint_type).toEqual('slow_speed');
    expect(result.description).toEqual(testComplaintInput.description);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update admin notes', async () => {
    // Create initial complaint
    const createResult = await db.insert(complaintsTable)
      .values({
        class_type: testComplaintInput.class_type,
        complaint_type: testComplaintInput.complaint_type,
        location: testComplaintInput.location,
        description: testComplaintInput.description,
        student_name: testComplaintInput.student_name,
        student_contact: testComplaintInput.student_contact
      })
      .returning()
      .execute();

    const complaintId = createResult[0].id;

    const updateInput: UpdateComplaintInput = {
      id: complaintId,
      admin_notes: 'Investigating network issues in Building 1'
    };

    const result = await updateComplaint(updateInput);

    // Verify returned data
    expect(result.id).toEqual(complaintId);
    expect(result.admin_notes).toEqual('Investigating network issues in Building 1');
    expect(result.status).toEqual('pending'); // Should remain unchanged
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update both status and admin notes', async () => {
    // Create initial complaint
    const createResult = await db.insert(complaintsTable)
      .values({
        class_type: testComplaintInput.class_type,
        complaint_type: testComplaintInput.complaint_type,
        location: testComplaintInput.location,
        description: testComplaintInput.description,
        student_name: testComplaintInput.student_name,
        student_contact: testComplaintInput.student_contact
      })
      .returning()
      .execute();

    const complaintId = createResult[0].id;

    const updateInput: UpdateComplaintInput = {
      id: complaintId,
      status: 'resolved',
      admin_notes: 'Network infrastructure upgraded. Issue resolved.'
    };

    const result = await updateComplaint(updateInput);

    // Verify returned data
    expect(result.id).toEqual(complaintId);
    expect(result.status).toEqual('resolved');
    expect(result.admin_notes).toEqual('Network infrastructure upgraded. Issue resolved.');
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update updated_at timestamp in database', async () => {
    // Create initial complaint
    const createResult = await db.insert(complaintsTable)
      .values({
        class_type: testComplaintInput.class_type,
        complaint_type: testComplaintInput.complaint_type,
        location: testComplaintInput.location,
        description: testComplaintInput.description,
        student_name: testComplaintInput.student_name,
        student_contact: testComplaintInput.student_contact
      })
      .returning()
      .execute();

    const complaintId = createResult[0].id;
    const originalUpdatedAt = createResult[0].updated_at;

    // Wait a bit to ensure timestamp difference
    await new Promise(resolve => setTimeout(resolve, 10));

    const updateInput: UpdateComplaintInput = {
      id: complaintId,
      status: 'in_progress'
    };

    const result = await updateComplaint(updateInput);

    // Query database to verify update
    const updatedComplaint = await db.select()
      .from(complaintsTable)
      .where(eq(complaintsTable.id, complaintId))
      .execute();

    expect(updatedComplaint).toHaveLength(1);
    expect(updatedComplaint[0].status).toEqual('in_progress');
    expect(updatedComplaint[0].updated_at).toBeInstanceOf(Date);
    expect(updatedComplaint[0].updated_at.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });

  it('should set admin_notes to null when explicitly provided', async () => {
    // Create initial complaint with admin notes
    const createResult = await db.insert(complaintsTable)
      .values({
        class_type: testComplaintInput.class_type,
        complaint_type: testComplaintInput.complaint_type,
        location: testComplaintInput.location,
        description: testComplaintInput.description,
        student_name: testComplaintInput.student_name,
        student_contact: testComplaintInput.student_contact,
        admin_notes: 'Initial admin note'
      })
      .returning()
      .execute();

    const complaintId = createResult[0].id;

    const updateInput: UpdateComplaintInput = {
      id: complaintId,
      admin_notes: null
    };

    const result = await updateComplaint(updateInput);

    // Verify admin_notes was set to null
    expect(result.admin_notes).toBeNull();
  });

  it('should throw error when complaint does not exist', async () => {
    const updateInput: UpdateComplaintInput = {
      id: 99999,
      status: 'resolved'
    };

    await expect(updateComplaint(updateInput)).rejects.toThrow(/not found/i);
  });
});
