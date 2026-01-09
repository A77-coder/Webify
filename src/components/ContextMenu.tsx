import React from 'react';
import useStore from '../store/useStore';
import type { NoteShape } from '../types';
import { MarkerType } from '@xyflow/react';

interface ContextMenuProps {
    id: string; // Node or Edge ID
    type: 'node' | 'edge';
    top: number;
    left: number;
    onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ id, type, top, left, onClose }) => {
    const { updateNote, updateEdge } = useStore();

    // -- Node Actions --
    const handleShapeChange = (shape: NoteShape) => {
        updateNote(id, { shape });
        onClose();
    };

    const handleColorChange = (color: string) => {
        updateNote(id, { color });
        onClose();
    };

    // -- Edge Actions --
    const handleEdgeTypeChange = (edgeType: 'default' | 'arrow' | 'double') => {
        let newProps: any = { type: 'default', markerEnd: undefined, style: undefined };

        if (edgeType === 'arrow') {
            newProps.markerEnd = { type: MarkerType.ArrowClosed };
        } else if (edgeType === 'double') {
            newProps.type = 'double';
        }

        updateEdge(id, newProps);
        onClose();
    };

    // Colors palette
    const colors = [
        '#FF5F56', '#FFBD2E', '#27C93F', '#33CCCC', '#3377CC', '#9966CC', '#F06292'
    ];

    return (
        <div
            className="absolute z-50 bg-white dark:bg-[#2a2a3e] border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl p-2 min-w-[160px] flex flex-col gap-2 animate-in fade-in zoom-in duration-150"
            style={{ top, left }}
        >
            {type === 'node' && (
                <>
                    <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 uppercase">Shape</span>
                        <button onClick={() => handleShapeChange('rectangle')} className="text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-200">
                            Rectangle
                        </button>
                        <button onClick={() => handleShapeChange('stadium')} className="text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-200">
                            Stadium
                        </button>
                        <button onClick={() => handleShapeChange('diamond')} className="text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-200">
                            Diamond
                        </button>
                    </div>
                    <div className="h-px bg-gray-200 dark:bg-gray-700 my-1" />
                    <div className="flex flex-col gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 uppercase">Color</span>
                        <div className="flex flex-wrap gap-1 px-2">
                            {colors.map(c => (
                                <button
                                    key={c}
                                    onClick={() => handleColorChange(c)}
                                    className="w-5 h-5 rounded-full hover:scale-110 transition-transform"
                                    style={{ backgroundColor: c }}
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}

            {type === 'edge' && (
                <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2 uppercase">Line Type</span>
                    <button onClick={() => handleEdgeTypeChange('default')} className="text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-200">
                        Default
                    </button>
                    <button onClick={() => handleEdgeTypeChange('arrow')} className="text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-200">
                        Arrow
                    </button>
                    <button onClick={() => handleEdgeTypeChange('double')} className="text-left px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded text-sm text-gray-700 dark:text-gray-200">
                        Double Line
                    </button>
                </div>
            )}
        </div>
    );
};

export default ContextMenu;
