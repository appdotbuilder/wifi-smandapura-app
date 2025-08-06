
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { wifiCredentialsTable } from '../db/schema';
import { type GetWifiCredentialsInput } from '../schema';
import { getWifiCredentials } from '../handlers/get_wifi_credentials';

describe('getWifiCredentials', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return wifi credentials for existing class type', async () => {
    // Create test data
    await db.insert(wifiCredentialsTable)
      .values({
        class_type: '10A',
        username: 'wifi_10a_user',
        password: 'secure_password_123'
      })
      .execute();

    const input: GetWifiCredentialsInput = {
      class_type: '10A'
    };

    const result = await getWifiCredentials(input);

    expect(result).not.toBeNull();
    expect(result!.class_type).toEqual('10A');
    expect(result!.username).toEqual('wifi_10a_user');
    expect(result!.password).toEqual('secure_password_123');
    expect(result!.id).toBeDefined();
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existing class type', async () => {
    const input: GetWifiCredentialsInput = {
      class_type: '12F'
    };

    const result = await getWifiCredentials(input);

    expect(result).toBeNull();
  });

  it('should return correct credentials when multiple records exist', async () => {
    // Create multiple test records
    await db.insert(wifiCredentialsTable)
      .values([
        {
          class_type: '10A',
          username: 'wifi_10a_user',
          password: 'password_10a'
        },
        {
          class_type: '11B',
          username: 'wifi_11b_user',
          password: 'password_11b'
        },
        {
          class_type: '12C',
          username: 'wifi_12c_user',
          password: 'password_12c'
        }
      ])
      .execute();

    const input: GetWifiCredentialsInput = {
      class_type: '11B'
    };

    const result = await getWifiCredentials(input);

    expect(result).not.toBeNull();
    expect(result!.class_type).toEqual('11B');
    expect(result!.username).toEqual('wifi_11b_user');
    expect(result!.password).toEqual('password_11b');
  });
});
