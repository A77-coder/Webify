import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { NoteNode, AttributeNode } from '../types';
import useStore from '../store/useStore';

// --- Note Node ---
// --- Note Node ---
export const NoteNodeComponent = memo(({ id, data, selected }: NodeProps<NoteNode>) => {
    const setEditingNote = useStore(state => state.setEditingNote);

    // Determine shape styles
    const shape = data.shape || 'stadium'; // Default to stadium if undefined

    let shapeClasses = 'rounded-2xl'; // Default / Rectangle
    let contentClasses = '';

    if (shape === 'stadium') {
        shapeClasses = 'rounded-full';
    } else if (shape === 'diamond') {
        shapeClasses = 'rotate-45 rounded-lg aspect-square justify-center';
        contentClasses = '-rotate-45';
    } else if (shape === 'rectangle') {
        shapeClasses = 'rounded-lg';
    }

    // Handles configuration
    // We can show handles on hover or keep them invisible until connected? 
    // User requested multi-directional handles.
    // Let's make them slightly visible on hover or selection? 
    // For now, keep visual style consistent (invisible target/source dots or small dots).
    // The previous implementation had visible dots. Let's keep them small/subtle.

    return (
        <div
            onClick={() => setEditingNote(id)}
            className={`
                cursor-pointer
                relative min-w-[120px] px-4 py-3 shadow-lg 
                transition-all duration-200 flex items-center justify-center
                backdrop-blur-sm border
                ${shapeClasses}
                ${selected ? 'scale-110 ring-2 ring-white/50' : 'hover:scale-105'}
                ${data.highlighted ? 'ring-4 ring-yellow-400 animate-pulse' : ''}
            `}
            style={{
                backgroundColor: data.color,
                borderColor: 'rgba(255, 255, 255, 0.2)',
                color: '#fff',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)', // Glassmorphism heavy shadow
            }}
        >
            {/* Multi-directional Handles */}
            <Handle id="target-top" type="target" position={Position.Top} className="!w-2 !h-2 !bg-white/40 !border-none" />
            <Handle id="source-top" type="source" position={Position.Top} className="!w-2 !h-2 !bg-white/40 !border-none" />

            <Handle id="target-bottom" type="target" position={Position.Bottom} className="!w-2 !h-2 !bg-white/40 !border-none" />
            <Handle id="source-bottom" type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-white/40 !border-none" />

            <Handle id="target-left" type="target" position={Position.Left} className="!w-2 !h-2 !bg-white/40 !border-none" />
            <Handle id="source-left" type="source" position={Position.Left} className="!w-2 !h-2 !bg-white/40 !border-none" />

            <Handle id="target-right" type="target" position={Position.Right} className="!w-2 !h-2 !bg-white/40 !border-none" />
            <Handle id="source-right" type="source" position={Position.Right} className="!w-2 !h-2 !bg-white/40 !border-none" />

            <div className={`flex flex-col items-center gap-1 ${contentClasses}`}>
                <span className="font-bold text-sm tracking-wide drop-shadow-md text-center">
                    {data.label}
                </span>
            </div>
        </div>
    );
});

// --- Attribute Node ---
export const AttributeNodeComponent = memo(({ data, selected }: NodeProps<AttributeNode>) => {
    const alignConnectedNotes = useStore(state => state.alignConnectedNotes);

    const handleDoubleClick = () => {
        // Align all notes with this attribute vertically
        alignConnectedNotes(data.label);
    };

    return (
        <div
            onDoubleClick={handleDoubleClick}
            className={`
                px-3 py-1 rounded-full text-xs font-semibold cursor-pointer
                bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300
                border border-slate-300 dark:border-slate-600
                shadow-sm flex items-center justify-center
                transform transition-all duration-200
                ${selected ? 'ring-2 ring-blue-400 scale-110' : ''}
                ${data.highlighted ? 'ring-4 ring-yellow-400 animate-pulse bg-yellow-100 dark:bg-yellow-900' : ''}
            `}
        >
            {/* 
               Optimize convergence: Use a single target handle in the center.
               This allows edges from all directions to point straight to the center 
               of the node, creating a cleaner star-like appearance.
            */}
            <Handle
                type="target"
                position={Position.Top} // Position type doesn't matter much when using absolute centering
                style={{
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 1,
                    height: 1,
                    opacity: 0,
                    border: 'none',
                    background: 'transparent'
                }}
            />
            {data.label}
        </div>
    );
});
