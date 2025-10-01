import { useEffect, useRef, useState } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import type { ComponentWithDependencies } from '@/types';
import type { Core } from 'cytoscape';

interface DependencyGraphProps {
  components: ComponentWithDependencies[];
  onNodeClick: (componentId: string) => void;
  className?: string;
}

export function DependencyGraph({ components, onNodeClick, className = '' }: DependencyGraphProps) {
  const [elements, setElements] = useState<any[]>([]);
  const [layout, setLayout] = useState('cose');
  const cyRef = useRef<any>(null);

  // Convert components to Cytoscape elements
  useEffect(() => {
    const nodes = components.map(component => ({
      data: {
        id: component.id,
        name: component.name,
        status: component.status,
        owner: component.owner,
        size: Math.max(20, Math.min(60, 20 + component.required_by_count * 5))
      }
    }));

    // For now, create a simple mock dependency structure
    // In a real implementation, this would come from the dependencies table
    const edges: Array<{data: {id: string, source: string, target: string}}> = [];
    
    // Create some mock dependencies for demonstration
    if (components.length > 1) {
      for (let i = 0; i < Math.min(components.length - 1, 3); i++) {
        edges.push({
          data: {
            id: `edge-${i}`,
            source: components[i].id,
            target: components[i + 1].id
          }
        });
      }
    }

    setElements([...nodes, ...edges]);
  }, [components]);

  const stylesheet = [
    {
      selector: 'node',
      style: {
        'background-color': '#3b82f6',
        'label': 'data(name)',
        'color': '#111827',
        'text-valign': 'center',
        'text-halign': 'center',
        'font-size': '12px',
        'font-weight': 600,
        'width': 'data(size)',
        'height': 'data(size)',
        'border-width': 2,
        'border-color': '#ffffff',
        'text-outline-width': 2,
        'text-outline-color': '#ffffff'
      }
    },
    {
      selector: 'node[status="production"]',
      style: {
        'background-color': '#10b981'
      }
    },
    {
      selector: 'node[status="in_development"]',
      style: {
        'background-color': '#f59e0b'
      }
    },
    {
      selector: 'node[status="planning"]',
      style: {
        'background-color': '#6b7280'
      }
    },
    {
      selector: 'node[status="blocked"]',
      style: {
        'background-color': '#ef4444'
      }
    },
    {
      selector: 'edge',
      style: {
        'width': 2,
        'line-color': '#9ca3af',
        'target-arrow-color': '#9ca3af',
        'target-arrow-shape': 'triangle',
        'curve-style': 'bezier'
      }
    },
    {
      selector: 'node:selected',
      style: {
        'border-width': 3,
        'border-color': '#3b82f6'
      }
    },
    {
      selector: 'node:hover',
      style: {
        'border-width': 3,
        'border-color': '#60a5fa'
      }
    }
  ];

  const handleNodeClick = (event: {target: {data: () => {id: string}}}) => {
    const node = event.target;
    const nodeData = node.data();
    
    // Pass the component ID to the parent
    onNodeClick(nodeData.id);
  };

  const handleFit = () => {
    if (cyRef.current) {
      cyRef.current.fit();
    }
  };

  const handleResetZoom = () => {
    if (cyRef.current) {
      cyRef.current.zoom(1);
      cyRef.current.center();
    }
  };

  const handleLayoutChange = (newLayout: string) => {
    setLayout(newLayout);
  };

  if (components.length === 0) {
    return (
      <div className={`flex items-center justify-center h-96 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 ${className}`}>
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-2">No components to display</p>
          <p className="text-gray-400 text-sm">Sync from GitHub to see the dependency graph</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
      {/* Graph Controls */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={handleFit}
          className="px-3 py-1 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Fit
        </button>
        <button
          onClick={handleResetZoom}
          className="px-3 py-1 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Reset Zoom
        </button>
        <select
          value={layout}
          onChange={(e) => handleLayoutChange(e.target.value)}
          className="px-3 py-1 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="cose">Cose</option>
          <option value="grid">Grid</option>
          <option value="circle">Circle</option>
          <option value="concentric">Concentric</option>
        </select>
      </div>

      {/* Legend */}
      <div className="absolute top-4 left-4 z-10 bg-white border border-gray-300 rounded-md p-3">
        <h4 className="text-sm font-semibold text-gray-900 mb-2">Status Legend</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Production</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>In Development</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-500"></div>
            <span>Planning</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Blocked</span>
          </div>
        </div>
      </div>

      {/* Cytoscape Graph */}
      <div className="h-96">
        <CytoscapeComponent
          elements={elements}
          style={{ width: '100%', height: '100%' }}
          stylesheet={stylesheet}
          layout={{
            name: layout,
            fit: true,
            padding: 30,
            animate: true,
            animationDuration: 1000
          }}
          cy={(cy: Core) => {
            cyRef.current = cy;
            cy.on('tap', 'node', handleNodeClick);
          }}
        />
      </div>
    </div>
  );
}
