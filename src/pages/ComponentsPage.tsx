import { useState, useEffect } from 'react';
import { useComponents } from '@/contexts/ComponentsContext';
import { ComponentCard } from '@/components/ComponentCard';
import { ComponentModal } from '@/components/ComponentModal';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import type { ComponentWithDependencies, ComponentDetails } from '@/types';
import { supabase } from '@/lib/supabase';

type FilterType = 'all' | 'my';

export function ComponentsPage() {
  const { components, loading, error, fetchComponents } = useComponents();
  const [filter, setFilter] = useState<FilterType>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [componentDetails, setComponentDetails] = useState<ComponentDetails | null>(null);

  // Fetch components on mount
  useEffect(() => {
    fetchComponents();
  }, [fetchComponents]);

  // Filter components based on current filter
  const filteredComponents = components.filter(component => {
    if (filter === 'my') {
      // For MVP, assume current user is "admin" - in real app would get from auth
      return component.owner === 'admin' || component.owner === 'Kurt' || component.owner === 'Jose';
    }
    return true;
  });

  // Handle component card click
  const handleComponentClick = async (component: ComponentWithDependencies) => {
    try {
      // Fetch full component details with dependencies
      const { data: componentData, error: componentError } = await supabase
        .from('components')
        .select(`
          *,
          dependencies:component_dependencies(
            depends_on:components(*)
          ),
          required_by:component_dependencies!depends_on_id(
            component:components(*)
          ),
          resources:component_resources(*),
          specs:spec_versions(*)
        `)
        .eq('id', component.id)
        .single();

      if (componentError) {
        console.error('Error fetching component details:', componentError);
        return;
      }

      setComponentDetails(componentData as ComponentDetails);
      setModalOpen(true);
    } catch (err) {
      console.error('Error opening component modal:', err);
    }
  };

  // Close modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setComponentDetails(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading components...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading components: {error}</p>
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
        <h1 className="text-3xl font-bold text-gray-900">Components</h1>
        <div className="flex space-x-2">
          <Button
            variant={filter === 'all' ? 'primary' : 'secondary'}
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'my' ? 'primary' : 'secondary'}
            onClick={() => setFilter('my')}
          >
            My Components
          </Button>
        </div>
      </div>

      {/* Components Grid */}
      {filteredComponents.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'my' ? 'No components assigned to you' : 'No components found'}
            </h3>
            <p className="text-gray-500 mb-4">
              {filter === 'my' 
                ? 'Components you own will appear here.' 
                : 'Try syncing from GitHub to load components.'
              }
            </p>
            {filter === 'all' && (
              <Button onClick={() => window.location.href = '/settings'}>
                Go to Settings
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredComponents.map((component) => (
            <ComponentCard
              key={component.id}
              component={component}
              onClick={() => handleComponentClick(component)}
            />
          ))}
        </div>
      )}

      {/* Component Detail Modal */}
      {modalOpen && componentDetails && (
        <ComponentModal
          component={componentDetails}
          isOpen={modalOpen}
          onClose={handleCloseModal}
          onComponentClick={handleComponentClick}
        />
      )}
    </div>
  );
}
