import { useState, useCallback } from 'react';

const STORAGE_KEY = 'guestapp:activeTab';

export function useActiveTab(tabs: string[]) {
  const [activeTab, setActiveTab] = useState<string>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && tabs.includes(stored) ? stored : (tabs[0] ?? 'All');
  });

  const setTab = useCallback((tab: string) => {
    setActiveTab(tab);
    localStorage.setItem(STORAGE_KEY, tab);
  }, []);

  return { activeTab, setTab };
}
