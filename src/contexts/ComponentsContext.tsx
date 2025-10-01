import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import type { ComponentWithDependencies } from '@/types';

// Context state interface
interface ComponentsContextType {
  components: ComponentWithDependencies[];
  loading: boolean;
  error: string | null;
  fetchComponents: () => Promise<void>;
  syncFromGitHub: () => Promise<void>;
}

// Create the context
const ComponentsContext = createContext<ComponentsContextType | undefined>(undefined);

// Provider component props
interface ComponentsProviderProps {
  children: ReactNode;
}

// Provider component
export function ComponentsProvider({ children }: ComponentsProviderProps) {
  const [components, setComponents] = useState<ComponentWithDependencies[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch components from Supabase
  const fetchComponents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Use the query from api-design.md for components with dependency counts
      const { data, error: fetchError } = await supabase
        .from('component_with_dependencies')
        .select('*')
        .order('name', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      setComponents(data || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch components';
      setError(errorMessage);
      console.error('Error fetching components:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Sync from GitHub (stub implementation for now)
  const syncFromGitHub = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Implement actual GitHub sync via Edge Function
      // For now, just log and refresh components
      
      // Call the Edge Function (stub for now)
      const { error: syncError } = await supabase.functions.invoke('sync-github-projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (syncError) {
        throw syncError;
      }

      
      // Refresh components after sync
      await fetchComponents();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to sync from GitHub';
      setError(errorMessage);
      console.error('Error syncing from GitHub:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchComponents]);

  const value: ComponentsContextType = {
    components,
    loading,
    error,
    fetchComponents,
    syncFromGitHub,
  };

  return (
    <ComponentsContext.Provider value={value}>
      {children}
    </ComponentsContext.Provider>
  );
}

// Custom hook to use the context
export function useComponents(): ComponentsContextType {
  const context = useContext(ComponentsContext);
  
  if (context === undefined) {
    throw new Error('useComponents must be used within a ComponentsProvider');
  }
  
  return context;
}
