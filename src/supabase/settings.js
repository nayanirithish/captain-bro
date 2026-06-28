import { supabase, isMockSupabase } from './supabaseClient';

// Mock settings for offline mode
let mockSettings = {
  id: 1,
  store_name: 'Captain Bro',
  store_lat: 17.9689,
  store_lng: 79.5941,
  store_address: 'Chowrasta, Warangal',
  min_order_value: 150.00,
  base_delivery_fee: 30.00,
  store_status: 'open',
  updated_at: new Date().toISOString()
};

/**
 * Fetches the global store settings
 */
export const getStoreSettings = async () => {
  if (isMockSupabase) {
    return mockSettings;
  }

  const { data, error } = await supabase
    .from('store_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) {
    console.error("Error fetching store settings:", error);
    // Return fallback if table doesn't exist yet
    return mockSettings;
  }

  return data;
};

/**
 * Updates the global store settings
 * @param {Object} updates - The fields to update
 */
export const updateStoreSettings = async (updates) => {
  if (isMockSupabase) {
    mockSettings = { ...mockSettings, ...updates, updated_at: new Date().toISOString() };
    return mockSettings;
  }

  const { data, error } = await supabase
    .from('store_settings')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', 1)
    .select()
    .single();

  if (error) {
    console.error("Error updating store settings:", error);
    throw error;
  }

  return data;
};
