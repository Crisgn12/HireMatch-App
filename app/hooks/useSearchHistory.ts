// hooks/useSearchHistory.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const SEARCH_HISTORY_KEY = '@hirematch_search_history';
const MAX_HISTORY_ITEMS = 10;

interface UseSearchHistoryReturn {
  searchHistory: string[];
  addSearch: (query: string) => Promise<void>;
  removeSearch: (query: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  loading: boolean;
}

export const useSearchHistory = (): UseSearchHistoryReturn => {
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar historial al montar
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const historyJson = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
      if (historyJson) {
        const history = JSON.parse(historyJson);
        setSearchHistory(Array.isArray(history) ? history : []);
      }
    } catch (error) {
      console.error('Error loading search history:', error);
      setSearchHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const addSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;

    try {
      const trimmedQuery = query.trim();
      
      // Eliminar duplicados y agregar al inicio
      const updatedHistory = [
        trimmedQuery,
        ...searchHistory.filter(item => 
          item.toLowerCase() !== trimmedQuery.toLowerCase()
        ),
      ].slice(0, MAX_HISTORY_ITEMS);

      setSearchHistory(updatedHistory);
      await AsyncStorage.setItem(
        SEARCH_HISTORY_KEY, 
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.error('Error adding search to history:', error);
    }
  }, [searchHistory]);

  const removeSearch = useCallback(async (query: string) => {
    try {
      const updatedHistory = searchHistory.filter(item => item !== query);
      setSearchHistory(updatedHistory);
      await AsyncStorage.setItem(
        SEARCH_HISTORY_KEY,
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.error('Error removing search from history:', error);
    }
  }, [searchHistory]);

  const clearHistory = useCallback(async () => {
    try {
      setSearchHistory([]);
      await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  }, []);

  return {
    searchHistory,
    addSearch,
    removeSearch,
    clearHistory,
    loading,
  };
};