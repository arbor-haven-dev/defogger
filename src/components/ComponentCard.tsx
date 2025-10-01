import { Badge } from './ui/Badge';
import type { ComponentWithDependencies } from '@/types';

interface ComponentCardProps {
  component: ComponentWithDependencies;
  onClick: (component: ComponentWithDependencies) => void;
}

export function ComponentCard({ component, onClick }: ComponentCardProps) {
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'production':
        return '🟢';
      case 'in_development':
        return '🟡';
      case 'planning':
        return '⚪';
      case 'blocked':
        return '🔴';
      default:
        return '⚪';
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

  const getSpecLockIcon = () => {
    // For now, assume all specs are locked (🔒) - this would come from spec_versions table
    return '🔒';
  };

  return (
    <div 
      className="bg-white border border-gray-200 rounded-lg p-4 transition-all duration-150 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
      onClick={() => onClick(component)}
    >
      {/* Component Name */}
      <div className="text-lg font-semibold text-gray-900 mb-2">
        {component.name}
      </div>
      
      {/* Owner */}
      <div className="text-sm text-gray-600 mb-3">
        Owner: {component.owner}
      </div>
      
      {/* Status Badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm">{getStatusIcon(component.status)}</span>
        <Badge 
          status={component.status as 'production' | 'in_development' | 'planning' | 'blocked' | 'review'}
          className={getStatusColor(component.status)}
        >
          {getStatusLabel(component.status)}
        </Badge>
      </div>
      
      {/* Spec Version */}
      <div className="text-sm text-gray-600 mb-3">
        Spec: v{component.current_spec_version} {getSpecLockIcon()}
      </div>
      
      {/* Dependencies Count */}
      <div className="flex justify-between text-xs text-gray-500 mb-2">
        <span>Dependencies: {component.depends_on_count}</span>
        <span>Required by: {component.required_by_count}</span>
      </div>
      
      {/* View Details Button */}
      <div className="mt-3">
        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
          View Details
        </button>
      </div>
    </div>
  );
}
