/**
 * © OpenOps Studio
 * Created by Mamdouh Aboammar
 * LinkedIn: https://www.linkedin.com/in/mamdouh-aboammar
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ReactFlow, Background, Controls, useNodesState, useEdgesState, addEdge, Node, Connection } from '@xyflow/react';
// CSS imported globally via index.html
import { LogoInputNode } from '../nodes/LogoInputNode';
import { MockupSpecNode } from '../nodes/MockupSpecNode';
import { ArrowLeft, Plus } from 'lucide-react';
import { eventBus } from '../../../core/EventBus';
import { MOCKUPS_SPACES_EVENTS } from '../events/events';

interface Props {
  onBack: () => void;
}

export const MockupsSpacesView: React.FC<Props> = ({ onBack }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([
    { id: 'logo-1', type: 'logoInput', position: { x: 100, y: 100 }, data: { label: 'Logo Source' } },
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  // Memoize nodeTypes to prevent re-rendering issues in React Flow
  const nodeTypes = useMemo(() => ({
    logoInput: LogoInputNode,
    mockupSpec: MockupSpecNode,
  }), []);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const handleGenerate = useCallback((nodeId: string, prompt: string, settings: any) => {
      // Find logo data - using closure value logoUrl
      // In a more complex app we would traverse the graph
      if (!logoUrl) {
          alert("Please upload a logo first");
          return;
      }

      eventBus.emit({
          type: MOCKUPS_SPACES_EVENTS.GENERATE_REQUESTED,
          source: 'MockupsSpacesView',
          payload: { id: nodeId, prompt, logoUrl, settings },
          meta: { correlationId: crypto.randomUUID() }
      });
  }, [logoUrl]);

  const addSpecNode = useCallback(() => {
    const id = `spec-${Date.now()}`;
    const newNode: Node = {
      id,
      type: 'mockupSpec',
      position: { x: 400, y: 100 + (nodes.length * 100) }, // Stagger
      data: { 
        label: 'New Mockup',
        logoUrl: logoUrl, // Pass global logo context
        onGenerate: (prompt: string, settings: any) => handleGenerate(id, prompt, settings)
      },
    };
    setNodes((nds) => [...nds, newNode]);
    
    // Auto connect if logo exists
    if (nodes.find(n => n.type === 'logoInput')) {
        setEdges(eds => addEdge({ source: 'logo-1', target: id, sourceHandle: 'logo', targetHandle: 'logo' }, eds));
    }
  }, [nodes, logoUrl, handleGenerate, setNodes, setEdges]);

  // Stable callback for logo upload
  const onLogoUpload = useCallback((url: string) => {
      setLogoUrl(url);
  }, []);
  
  // Sync state to nodes
  useEffect(() => {
      setNodes(nds => nds.map(n => {
          if (n.type === 'logoInput') {
              return { 
                  ...n, 
                  data: { 
                      ...n.data, 
                      onUpload: onLogoUpload,
                      logoUrl: logoUrl 
                  } 
              };
          }
          if (n.type === 'mockupSpec') {
              return { 
                  ...n, 
                  data: { 
                      ...n.data, 
                      logoUrl: logoUrl,
                      onGenerate: (prompt: string, settings: any) => handleGenerate(n.id, prompt, settings)
                  } 
              };
          }
          return n;
      }));
  }, [logoUrl, onLogoUpload, handleGenerate, setNodes]);

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-950 flex items-center px-4 justify-between z-10">
        <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"><ArrowLeft size={20}/></button>
            <h1 className="font-bold text-lg text-gray-800 dark:text-gray-100">Mockups Spaces</h1>
        </div>
        <button 
            onClick={addSpecNode}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
        >
            <Plus size={16} /> Add Mockup
        </button>
      </div>

      {/* Canvas */}
      <div className="flex-1 w-full h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
        >
          <Background color="#94a3b8" gap={20} size={1} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};