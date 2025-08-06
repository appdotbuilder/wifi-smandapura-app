
import { db } from '../db';
import { complaintsTable } from '../db/schema';
import { type ComplaintAnalytics } from '../schema';
import { desc, eq, sql } from 'drizzle-orm';

export async function getComplaintAnalytics(): Promise<ComplaintAnalytics> {
  try {
    // Get total complaints count
    const totalCountResult = await db.select({ count: sql<number>`cast(count(*) as int)` })
      .from(complaintsTable)
      .execute();
    const total_complaints = totalCountResult[0].count;

    // Get complaints by status
    const statusResults = await db.select({
      status: complaintsTable.status,
      count: sql<number>`cast(count(*) as int)`
    })
      .from(complaintsTable)
      .groupBy(complaintsTable.status)
      .execute();

    const complaints_by_status = {
      pending: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0
    };

    statusResults.forEach(result => {
      complaints_by_status[result.status] = result.count;
    });

    // Get complaints by type
    const typeResults = await db.select({
      complaint_type: complaintsTable.complaint_type,
      count: sql<number>`cast(count(*) as int)`
    })
      .from(complaintsTable)
      .groupBy(complaintsTable.complaint_type)
      .execute();

    const complaints_by_type = {
      slow_speed: 0,
      connection_unstable: 0,
      cannot_connect: 0,
      frequent_disconnection: 0,
      authentication_failed: 0,
      other: 0
    };

    typeResults.forEach(result => {
      complaints_by_type[result.complaint_type] = result.count;
    });

    // Get complaints by location
    const locationResults = await db.select({
      location: complaintsTable.location,
      count: sql<number>`cast(count(*) as int)`
    })
      .from(complaintsTable)
      .groupBy(complaintsTable.location)
      .execute();

    const complaints_by_location = {
      classroom_building_1: 0,
      classroom_building_2: 0,
      library: 0,
      laboratory: 0,
      cafeteria: 0,
      auditorium: 0,
      sports_hall: 0,
      outdoor_area: 0,
      other: 0
    };

    locationResults.forEach(result => {
      complaints_by_location[result.location] = result.count;
    });

    // Get recent complaints (last 10)
    const recent_complaints = await db.select()
      .from(complaintsTable)
      .orderBy(desc(complaintsTable.submitted_at))
      .limit(10)
      .execute();

    return {
      total_complaints,
      complaints_by_status,
      complaints_by_type,
      complaints_by_location,
      recent_complaints
    };
  } catch (error) {
    console.error('Getting complaint analytics failed:', error);
    throw error;
  }
}
