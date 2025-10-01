import { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter, CloseButton } from './ui/Modal';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';
import { supabase } from '@/lib/supabase';
import type { ComponentDetails, ComponentWithDependencies, SpecVersion } from '@/types';

interface ComponentModalProps {
  isOpen: boolean;
  onClose: () => void;
  component: ComponentDetails | null;
  onComponentClick: (component: ComponentWithDependencies) => void;
}

export function ComponentModal({ isOpen, onClose, component, onComponentClick }: ComponentModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && component) {
      fetchComponentDetails(component.id);
    }
  }, [isOpen, component]);

  const fetchComponentDetails = async (componentId: string) => {
    try {
      setLoading(true);
      setError(null);

      // Fetch full component details with dependencies, resources, and specs
      const { error: fetchError } = await supabase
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

      if (fetchError) {
        throw fetchError;
      }

      // Update the component with fetched details
      // This would be handled by the parent component in a real implementation
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch component details';
      setError(errorMessage);
      console.error('Error fetching component details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!component) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'production':
        return 'bg-green-100 text-green-800';
      case 'in_development':
        return 'bg-yellow-100 text-yellow-800';
      case 'planning':
        return 'bg-gray-100 text-gray-800';
      case 'blocked':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'production':
        return 'Production';
      case 'in_development':
        return 'In Development';
      case 'planning':
        return 'Planning';
      case 'blocked':
        return 'Blocked';
      default:
        return 'Unknown';
    }
  };

  const getSpecStatus = (specs: SpecVersion[]) => {
    if (!specs || specs.length === 0) return { status: 'Draft', locked: false };
    
    const latestSpec = specs[specs.length - 1];
    return {
      status: latestSpec.status,
      locked: latestSpec.status === 'locked' || latestSpec.status === 'production',
      lockedTo: latestSpec.locked_to_developer,
      lockedAt: latestSpec.locked_at
    };
  };

  const specInfo = getSpecStatus(component.specs || []);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalHeader>
        <ModalTitle>{component.name}</ModalTitle>
        <CloseButton onClose={onClose} />
      </ModalHeader>

      <ModalBody>
        {loading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Component Information</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-700">Owner:</span>
                  <span className="text-gray-900">{component.owner}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-700">Status:</span>
                  <Badge 
                    status={component.status as 'production' | 'in_development' | 'planning' | 'blocked' | 'review'}
                    className={getStatusColor(component.status)}
                  >
                    {getStatusLabel(component.status)}
                  </Badge>
                </div>
                {component.github_issue_id && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">GitHub Issue:</span>
                    <a 
                      href={`https://github.com/issues/${component.github_issue_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      #{component.github_issue_id}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Specification */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Specification</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-700">Version:</span>
                  <span className="text-gray-900">v{component.current_spec_version}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-700">Status:</span>
                  <span className="text-gray-900">
                    {specInfo.status} {specInfo.locked ? '🔒' : '✏️'}
                  </span>
                </div>
                {specInfo.locked && specInfo.lockedTo && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">Locked to:</span>
                    <span className="text-gray-900">{specInfo.lockedTo}</span>
                  </div>
                )}
                {specInfo.locked && specInfo.lockedAt && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">Locked at:</span>
                    <span className="text-gray-900">
                      {new Date(specInfo.lockedAt).toLocaleString()}
                    </span>
                  </div>
                )}
                {component.spec_path && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-700">Path:</span>
                    <span className="text-gray-900 font-mono text-sm">{component.spec_path}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Dependencies */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Dependencies ({component.dependencies?.length || 0})
              </h3>
              {component.dependencies && component.dependencies.length > 0 ? (
                <div className="space-y-2">
                  {component.dependencies.map((dep, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {dep.depends_on.name}
                        </span>
                        <span className="text-sm text-gray-600">
                          ({dep.depends_on.owner})
                        </span>
                        <Badge 
                          status={dep.depends_on.status as 'production' | 'in_development' | 'planning' | 'blocked' | 'review'}
                          className="text-xs"
                        >
                          {dep.depends_on.status}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onComponentClick(dep.depends_on as ComponentWithDependencies)}
                      >
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No dependencies</p>
              )}
            </div>

            {/* Required By */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Required By ({component.required_by?.length || 0})
              </h3>
              {component.required_by && component.required_by.length > 0 ? (
                <div className="space-y-2">
                  {component.required_by.map((req, index) => (
                    <div 
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {req.component.name}
                        </span>
                        <span className="text-sm text-gray-600">
                          ({req.component.owner})
                        </span>
                        <Badge 
                          status={req.component.status as 'production' | 'in_development' | 'planning' | 'blocked' | 'review'}
                          className="text-xs"
                        >
                          {req.component.status}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onComponentClick(req.component as ComponentWithDependencies)}
                      >
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No components depend on this one</p>
              )}
            </div>

            {/* Resources */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Resources ({component.resources?.length || 0})
              </h3>
              {component.resources && component.resources.length > 0 ? (
                <div className="space-y-2">
                  {component.resources.map((resource, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-md">
                      <span className="text-sm font-medium text-gray-700">
                        {resource.resource_type}:
                      </span>
                      <span className="text-sm text-gray-900">{resource.resource_name}</span>
                      {resource.notes && (
                        <span className="text-xs text-gray-500">({resource.notes})</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No resources defined</p>
              )}
            </div>
          </div>
        )}
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
