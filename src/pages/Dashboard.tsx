import { useEffect, useState } from 'react';
import { useComponents } from '@/contexts/ComponentsContext';
import { StatsCard } from '@/components/StatsCard';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { supabase } from '@/lib/supabase';
import type { SyncLog } from '@/types';

export function Dashboard() {
  const { components, loading, error, syncFromGitHub } = useComponents();
  const [recentSyncs, setRecentSyncs] = useState<SyncLog[]>([]);
  const [syncLoading, setSyncLoading] = useState(false);

  // Fetch recent sync activity
  useEffect(() => {
    const fetchRecentSyncs = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('sync_log')
          .select('*')
          .order('synced_at', { ascending: false })
          .limit(5);

        if (fetchError) {
          console.error('Error fetching sync logs:', fetchError);
          return;
        }

        setRecentSyncs(data || []);
      } catch (err) {
        console.error('Error fetching recent syncs:', err);
      }
    };

    fetchRecentSyncs();
  }, []);

  // Calculate stats
  const totalComponents = components.length;
  const activeDevelopers = new Set(components.map(c => c.owner)).size;
  const lockedSpecs = components.filter(c => c.current_spec_version > 0).length;
  const blockedComponents = components.filter(c => c.status === 'blocked').length;

  const handleSync = async () => {
    setSyncLoading(true);
    try {
      await syncFromGitHub();
    } finally {
      setSyncLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading dashboard: {error}</p>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Button 
          onClick={handleSync} 
          disabled={syncLoading}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {syncLoading ? 'Syncing...' : 'Sync Now'}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          value={totalComponents} 
          label="Total Components" 
        />
        <StatsCard 
          value={activeDevelopers} 
          label="Active Developers" 
        />
        <StatsCard 
          value={lockedSpecs} 
          label="Locked Specs" 
        />
        <StatsCard 
          value={blockedComponents} 
          label="Blocked Components" 
        />
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sync Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentSyncs.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              No sync activity yet. Click "Sync Now" to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {recentSyncs.map((sync) => (
                <div key={sync.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      sync.status === 'success' ? 'bg-green-500' :
                      sync.status === 'partial' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <div>
                      <p className="text-sm font-medium">
                        {sync.sync_type === 'manual' ? 'Manual sync' : 'Scheduled sync'} completed
                      </p>
                      <p className="text-xs text-gray-500">
                        {sync.records_synced} components updated
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(sync.synced_at).toLocaleString()}
                    </p>
                    {sync.error_message && (
                      <p className="text-xs text-red-500">
                        {sync.error_message}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="secondary" 
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => window.location.href = '/components'}
            >
              <div className="text-2xl">📦</div>
              <span>View Components</span>
            </Button>
            <Button 
              variant="secondary" 
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => window.location.href = '/graph'}
            >
              <div className="text-2xl">🕸️</div>
              <span>Dependency Graph</span>
            </Button>
            <Button 
              variant="secondary" 
              className="h-20 flex flex-col items-center justify-center space-y-2"
              onClick={() => window.location.href = '/specs'}
            >
              <div className="text-2xl">📋</div>
              <span>Manage Specs</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
