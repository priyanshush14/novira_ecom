import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loadingStore, setLoadingStore] = useState(true);

  const refreshStore = useCallback(async () => {
    try {
      const [settingsRes, categoriesRes] = await Promise.all([
        api.get('/settings'),
        api.get('/categories'),
      ]);
      setSettings(settingsRes.data.settings);
      setCategories(categoriesRes.data.categories || []);
    } catch (error) {
      console.error('Failed to load storefront settings:', error);
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  return (
    <StoreContext.Provider value={{ settings, categories, loadingStore, refreshStore }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
