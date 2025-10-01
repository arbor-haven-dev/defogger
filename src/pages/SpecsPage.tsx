import { useState, useEffect } from 'react';
import { useComponents } from '@/contexts/ComponentsContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from '@/components/ui/Modal';
import type { SpecVersion, Component } from '@/types';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';

type FilterType = 'all' | 'locked';

interface SpecWithComponent extends SpecVersion {
  component: Component;
}

export function SpecsPage() {
  const { components, loading, error } = useComponents();
  const [specs, setSpecs] = useState<SpecWithComponent[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [selectedSpec, setSelectedSpec] = useState<SpecWithComponent | null>(null);
  const [selectedDeveloper, setSelectedDeveloper] = useState('');
  const [lockLoading, setLockLoading] = useState(false);

  // Fetch specs on mount
  useEffect(() => {
    fetchSpecs();
  }, []);

  // Fetch all spec versions with component info
  const fetchSpecs = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('spec_versions')
        .select(`
          *,
          component:components(*)
        `)
        .order('created_at', { ascending: false });

      if (fetchError) {
        console.error('Error fetching specs:', fetchError);
        return;
      }

      setSpecs(data || []);
    } catch (err) {
      console.error('Error fetching specs:', err);
    }
  };

  // Filter specs based on current filter
  const filteredSpecs = specs.filter(spec => {
    if (filter === 'locked') {
      return spec.status === 'locked' || spec.status === 'production';
    }
    return true;
  });

  // Get unique developers from components
  const developers = Array.from(new Set(components.map(c => c.owner)));

  // Handle lock spec
  const handleLockSpec = async () => {
    if (!selectedSpec || !selectedDeveloper) return;

    setLockLoading(true);
    try {
      const { error: lockError } = await supabase
        .from('spec_versions')
        .update({
          status: 'locked',
          locked_at: new Date().toISOString(),
          locked_to_developer: selectedDeveloper,
        })
        .eq('id', selectedSpec.id);

      if (lockError) {
        console.error('Error locking spec:', lockError);
        return;
      }

      // Refresh specs
      await fetchSpecs();
      setLockModalOpen(false);
      setSelectedSpec(null);
      setSelectedDeveloper('');
    } catch (err) {
      console.error('Error locking spec:', err);
    } finally {
      setLockLoading(false);
    }
  };

  // Handle view spec in GitHub
  const handleViewSpec = (spec: SpecWithComponent) => {
    if (spec.spec_path) {
      // Construct GitHub URL - this would need to be configured based on your repo
      const githubUrl = `https://github.com/your-org/your-repo/blob/main/${spec.spec_path}`;
      window.open(githubUrl, '_blank');
    }
  };

  // Get status icon and color
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'draft':
        return { icon: '✏️', color: 'gray', text: 'Draft' };
      case 'sent':
        return { icon: '📤', color: 'blue', text: 'Sent' };
      case 'locked':
        return { icon: '🔒', color: 'yellow', text: 'Locked' };
      case 'production':
        return { icon: '🚀', color: 'green', text: 'Production' };
      default:
        return { icon: '❓', color: 'gray', text: 'Unknown' };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading specifications...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading specs: {error}</p>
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
        <h1 className="text-3xl font-bold text-gray-900">Specifications</h1>
        <div className="flex space-x-2">
          <Button
            variant={filter === 'all' ? 'primary' : 'secondary'}
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'locked' ? 'primary' : 'secondary'}
            onClick={() => setFilter('locked')}
          >
            Locked Only
          </Button>
        </div>
      </div>

      {/* Specs Table */}
      {filteredSpecs.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No specifications found
            </h3>
            <p className="text-gray-500">
              {filter === 'locked' 
                ? 'No locked specifications found.' 
                : 'Try syncing from GitHub to load specifications.'
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Component
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Version
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Locked To
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSpecs.map((spec) => {
                    const statusInfo = getStatusInfo(spec.status);
                    return (
                      <tr key={spec.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {spec.component.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            v{spec.version_number}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            status={statusInfo.text.toLowerCase() as any}
                            className="flex items-center space-x-1"
                          >
                            <span>{statusInfo.icon}</span>
                            <span>{statusInfo.text}</span>
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {spec.locked_to_developer || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {formatDate(spec.created_at)}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            {spec.status === 'draft' ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => {
                                  setSelectedSpec(spec);
                                  setLockModalOpen(true);
                                }}
                              >
                                Lock
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleViewSpec(spec)}
                              >
                                View
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lock Spec Modal */}
      <Modal isOpen={lockModalOpen} onClose={() => setLockModalOpen(false)}>
        <ModalHeader>
          <ModalTitle>Lock Specification</ModalTitle>
        </ModalHeader>
        <ModalBody>
          {selectedSpec && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Component:</p>
                <p className="font-medium">{selectedSpec.component.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Version:</p>
                <p className="font-medium">v{selectedSpec.version_number}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lock to developer:
                </label>
                <select
                  value={selectedDeveloper}
                  onChange={(e) => setSelectedDeveloper(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select developer...</option>
                  {developers.map((dev) => (
                    <option key={dev} value={dev}>
                      {dev}
                    </option>
                  ))}
                </select>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <span className="text-yellow-400">⚠️</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-800">
                      <strong>Warning:</strong> Once locked, this spec cannot be edited. 
                      Create a new version for changes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            variant="secondary"
            onClick={() => setLockModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            onClick={handleLockSpec}
            disabled={!selectedDeveloper || lockLoading}
            className="bg-yellow-600 hover:bg-yellow-700"
          >
            {lockLoading ? 'Locking...' : 'Lock Spec'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
