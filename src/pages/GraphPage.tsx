import { useState, useEffect } from 'react';
import { useComponents } from '@/contexts/ComponentsContext';
import { DependencyGraph } from '@/components/DependencyGraph';
import { ComponentModal } from '@/components/ComponentModal';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { ComponentWithDependencies, ComponentDetails } from '@/types';
import { supabase } from '@/lib/supabase';

export function GraphPage() {
  const { components, loading, error, fetchComponents } = useComponents();
  const [selectedComponent, setSelectedComponent] = useState<ComponentDetails | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Fetch components on mount
  useEffect(() => {
    fetchComponents();
  }, [fetchComponents]);

  // Handle node click in the graph
  const handleNodeClick = async (componentId: string) => {
    try {
      // Find the component in our current list
      const component = components.find(c => c.id === componentId);
      if (!component) return;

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
        .eq('id', componentId)
        .single();

      if (componentError) {
        console.error('Error fetching component details:', componentError);
        return;
      }

      setSelectedComponent(componentData as ComponentDetails);
      setModalOpen(true);
    } catch (err) {
      console.error('Error opening component modal:', err);
    }
  };

  // Close modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedComponent(null);
  };

  // Handle component click from modal (navigate to another component)
  const handleComponentClick = async (component: ComponentWithDependencies) => {
    await handleNodeClick(component.id);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dependency graph...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading graph: {error}</p>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (components.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🕸️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No components to visualize
            </h3>
            <p className="text-gray-500 mb-4">
              Sync components from GitHub to see the dependency graph.
            </p>
            <Button onClick={() => window.location.href = '/settings'}>
              Go to Settings
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dependency Graph</h1>
        <div className="flex space-x-2">
          <Button
            variant="secondary"
            onClick={() => window.location.href = '/components'}
          >
            View as Cards
          </Button>
        </div>
      </div>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Production</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>In Development</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-gray-500"></div>
              <span>Planning</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Blocked</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Review</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Graph Container */}
      <Card className="h-[600px]">
        <CardContent className="p-0 h-full">
          <DependencyGraph
            components={components}
            onNodeClick={handleNodeClick}
          />
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardContent className="py-4">
          <div className="text-sm text-gray-600">
            <p className="mb-2">
              <strong>How to use:</strong>
            </p>
            <ul className="list-disc list-inside space-y-1">
              <li>Click on any node to view component details</li>
              <li>Drag to pan around the graph</li>
              <li>Use mouse wheel to zoom in/out</li>
              <li>Node size indicates how many components depend on it</li>
              <li>Arrows show dependency relationships</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Component Detail Modal */}
      {modalOpen && selectedComponent && (
        <ComponentModal
          component={selectedComponent}
          isOpen={modalOpen}
          onClose={handleCloseModal}
          onComponentClick={handleComponentClick}
        />
      )}
    </div>
  );
}
