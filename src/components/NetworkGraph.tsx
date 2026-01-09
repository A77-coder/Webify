import React, { useState, useCallback } from 'react';
import {
    ReactFlow,
    Controls,
    Background,
    MiniMap,
    BackgroundVariant,
    type NodeMouseHandler,
    type EdgeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import useStore from '../store/useStore';

import { NoteNodeComponent, AttributeNodeComponent } from './Nodes';
import { DoubleEdge } from './CustomEdges';
import ContextMenu from './ContextMenu';

const nodeTypes = {
    note: NoteNodeComponent,
    attribute: AttributeNodeComponent,
};

const edgeTypes = {
    double: DoubleEdge,
};

const NetworkGraph: React.FC = () => {
    const { nodes, edges, onNodesChange, onEdgesChange, onConnect } = useStore();
    const [menu, setMenu] = useState<{ id: string; type: 'node' | 'edge'; top: number; left: number } | null>(null);

    const onNodeContextMenu: NodeMouseHandler = useCallback(
        (event, node) => {
            // Prevent native context menu
            event.preventDefault();

            // Calculate position
            // We use clientX/Y but might need adjustment relative to container?
            // Actually, for fixed/absolute context menu, clientX/Y works if menu is fixed, or we map to container.
            // Let's rely on event.clientX/Y from the mouse event.
            // But we need to check if 'node' is a NoteNode
            if (node.type === 'note') {
                setMenu({
                    id: node.id,
                    type: 'node',
                    top: event.clientY,
                    left: event.clientX,
                });
            }
        },
        []
    );

    const onEdgeContextMenu: EdgeMouseHandler = useCallback(
        (event, edge) => {
            event.preventDefault();
            setMenu({
                id: edge.id,
                type: 'edge',
                top: event.clientY,
                left: event.clientX,
            });
        },
        []
    );

    const onPaneClick = useCallback(() => setMenu(null), []);

    return (
        <div className="w-full h-full relative">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                deleteKeyCode={['Backspace', 'Delete']}
                edgesReconnectable
                fitView
                onNodeContextMenu={onNodeContextMenu}
                onEdgeContextMenu={onEdgeContextMenu}
                onPaneClick={onPaneClick}
                onMoveStart={onPaneClick} // Close menu on pan
            >
                <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
                <Controls />
                <MiniMap zoomable pannable />
            </ReactFlow>
            {menu && <ContextMenu {...menu} onClose={() => setMenu(null)} />}
        </div>
    );
};

export default NetworkGraph;
