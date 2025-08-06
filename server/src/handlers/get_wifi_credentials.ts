
import { db } from '../db';
import { wifiCredentialsTable } from '../db/schema';
import { type GetWifiCredentialsInput, type WifiCredentials } from '../schema';
import { eq } from 'drizzle-orm';

export const getWifiCredentials = async (input: GetWifiCredentialsInput): Promise<WifiCredentials | null> => {
  try {
    const results = await db.select()
      .from(wifiCredentialsTable)
      .where(eq(wifiCredentialsTable.class_type, input.class_type))
      .execute();

    if (results.length === 0) {
      return null;
    }

    return results[0];
  } catch (error) {
    console.error('Get WiFi credentials failed:', error);
    throw error;
  }
};
