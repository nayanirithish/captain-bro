import React, { createContext, useState, useEffect } from 'react';
import { getStoreSettings, updateStoreSettings } from '../supabase/settings';

export const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [storeSettings, setStoreSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const data = await getStoreSettings();
        setStoreSettings(data);
      } catch (err) {
        console.error("Failed to load store settings", err);
        setError("Failed to load store settings");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const updateSettings = async (updates) => {
    try {
      const updatedData = await updateStoreSettings(updates);
      setStoreSettings(updatedData);
      return updatedData;
    } catch (err) {
      console.error("Failed to update settings", err);
      throw err;
    }
  };

  const value = {
    storeSettings,
    loading,
    error,
    updateSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
