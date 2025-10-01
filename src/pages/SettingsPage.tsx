import { useState, useEffect } from 'react';
import { useComponents } from '@/contexts/ComponentsContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { supabase } from '@/lib/supabase';
import type { SyncLog } from '@/types';
import { formatDate } from '@/lib/utils';

export function SettingsPage() {
  const { syncFromGitHub, loading } = useComponents();
  const [lastSync, setLastSync] = useState<SyncLog | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [testLoading, setTestLoading] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);

  // Fetch last sync info on mount
  useEffect(() => {
    fetchLastSync();
    testConnection();
  }, []);

  // Fetch the most recent sync log
  const fetchLastSync = async () => {
    try {
      const { data, error } = await supabase
        .from('sync_log')
        .select('*')
        .order('synced_at', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        console.error('Error fetching last sync:', error);
        return;
      }

      setLastSync(data);
    } catch (err) {
      console.error('Error fetching last sync:', err);
    }
  };

  // Test GitHub connection
  const testConnection = async () => {
    setTestLoading(true);
    setConnectionStatus('checking');
    
    try {
      // Try to call the sync function to test connection
      const { error } = await supabase.functions.invoke('sync-github-projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ test: true }),
      });

      if (error) {
        console.error('Connection test failed:', error);
        setConnectionStatus('error');
      } else {
        setConnectionStatus('connected');
      }
    } catch (err) {
      console.error('Connection test error:', err);
      setConnectionStatus('error');
    } finally {
      setTestLoading(false);
    }
  };

  // Handle manual sync
  const handleSync = async () => {
    setSyncLoading(true);
    try {
      await syncFromGitHub();
      // Refresh last sync info
      await fetchLastSync();
    } finally {
      setSyncLoading(false);
    }
  };

  // Get connection status badge
  const getConnectionBadge = () => {
    switch (connectionStatus) {
      case 'checking':
        return <Badge status="planning">Checking...</Badge>;
      case 'connected':
        return <Badge status="production">✅ Connected</Badge>;
      case 'error':
        return <Badge status="blocked">❌ Error</Badge>;
      default:
        return <Badge status="planning">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
      </div>

      {/* GitHub Integration */}
      <Card>
        <CardHeader>
          <CardTitle>GitHub Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Organization
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                StantonManagement
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Repository
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                Defogger2
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Components Path
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                registry/components.json
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Specs Path
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                specs/
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center space-x-3">
              <Button
                variant="secondary"
                onClick={testConnection}
                disabled={testLoading}
              >
                {testLoading ? 'Testing...' : 'Test Connection'}
              </Button>
              {getConnectionBadge()}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sync Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Sync Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Auto-sync
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                Off (Manual only)
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Last Sync
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                {lastSync ? formatDate(lastSync.synced_at) : 'Never'}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <Button
              onClick={handleSync}
              disabled={syncLoading || loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {syncLoading ? 'Syncing...' : 'Sync Now'}
            </Button>
            <p className="text-sm text-gray-500 mt-2">
              Manually sync components and specifications from GitHub.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Version
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                Defogger v1.0.0
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Technology
              </label>
              <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-600">
                React + Supabase
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t">
            <p className="text-sm text-gray-600">
              Defogger helps prevent developers from breaking each other's work by tracking 
              component ownership, dependencies, and specification versions.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Environment Info (Development Only) */}
      {import.meta.env.DEV && (
        <Card>
          <CardHeader>
            <CardTitle>Environment Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium">Supabase URL:</span>
                <span className="ml-2 text-gray-600">
                  {import.meta.env.VITE_SUPABASE_URL ? '✅ Set' : '❌ Missing'}
                </span>
              </div>
              <div>
                <span className="font-medium">Supabase Key:</span>
                <span className="ml-2 text-gray-600">
                  {import.meta.env.VITE_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
