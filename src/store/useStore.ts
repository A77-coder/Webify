import { create } from 'zustand';
import {
    applyNodeChanges,
    applyEdgeChanges,
    addEdge,
} from '@xyflow/react';
import type {
    Edge,
    OnNodesChange,
    OnEdgesChange,
    NodeChange,
    EdgeChange,
    Connection,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import type { AppNode, NoteData, NoteNode, AttributeNode } from '../types';
import { NOTE_COLORS } from '../theme/colors';

// Helper to get random color
const getRandomColor = () => NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];

interface AppState {
    // Persistent Domain State
    rawNotes: Record<string, NoteData>;
    manualEdges: Edge[];

    // View State
    nodes: AppNode[];
    edges: Edge[];
    viewMode: 'manual' | 'attribute';
    theme: 'light' | 'dark';

    editingNoteId: string | null;
    searchQuery: string;

    // Actions
    setTheme: (theme: 'light' | 'dark') => void;
    setViewMode: (mode: 'manual' | 'attribute') => void;
    setEditingNote: (id: string | null) => void;
    setSearchQuery: (query: string) => void;

    addNote: (title: string, attributes?: string[]) => void;
    updateNote: (id: string, data: Partial<NoteData>) => void;
    updateEdge: (id: string, data: Partial<Edge>) => void;
    loadProject: (notes: Record<string, NoteData>, edges: Edge[]) => void;
    alignConnectedNotes: (attributeLabel: string) => void;

    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    onConnect: (connection: Connection) => void;
}

// Helper to recalculate nodes/edges based on current state and mode
const syncView = (
    rawNotes: Record<string, NoteData>,
    manualEdges: Edge[],
    viewMode: 'manual' | 'attribute',
    searchQuery: string = ''
): { nodes: AppNode[], edges: Edge[] } => {

    const normalizedQuery = searchQuery.trim().toLowerCase();

    // 1. Convert rawNotes to NoteNodes
    const noteNodes: NoteNode[] = Object.values(rawNotes).map(note => {
        // Check if any attribute matches the search query
        const normalizedAttrs = note.attributes.map(a => a.trim().toLowerCase());
        const isHighlighted = normalizedQuery
            ? normalizedAttrs.some(attr => attr.includes(normalizedQuery))
            : false;

        return {
            id: note.id,
            type: 'note', // Corresponds to custom node type
            position: { x: note.x || 0, y: note.y || 0 },
            data: {
                label: note.title,
                color: note.color,
                shape: note.shape, // Pass shape to view model
                attributeIds: note.attributes,
                highlighted: isHighlighted,
            }
        };
    });

    if (viewMode === 'manual') {
        return {
            nodes: noteNodes,
            edges: manualEdges,
        };
    } else {
        // Attribute Mode logic
        const attributeMap = new Map<string, { id: string; notePositions: { x: number; y: number }[] }>(); // label -> {id, positions}
        const edges: Edge[] = [];

        // First pass: collect all notes for each attribute
        Object.values(rawNotes).forEach(note => {
            note.attributes.forEach(rawAttrLabel => {
                // Normalize: trim and lowercase for consistent matching
                const attrLabel = rawAttrLabel.trim().toLowerCase();
                if (!attrLabel) return;

                let attrData = attributeMap.get(attrLabel);
                if (!attrData) {
                    attrData = {
                        id: `attr-${attrLabel}`,
                        notePositions: []
                    };
                    attributeMap.set(attrLabel, attrData);
                }

                // Collect note position for centroid calculation
                attrData.notePositions.push({ x: note.x || 0, y: note.y || 0 });

                // Link Note -> Attribute
                edges.push({
                    id: `e-${note.id}-${attrData.id}`,
                    source: note.id,
                    target: attrData.id,
                    type: 'default',
                    animated: true,
                    style: { stroke: '#ccc' },
                });
            });
        });

        // Second pass: create attribute nodes at centroid positions
        const attrNodes: AttributeNode[] = [];
        attributeMap.forEach((attrData, attrLabel) => {
            // Calculate centroid (average position of all connected notes)
            const centroidX = attrData.notePositions.reduce((sum, p) => sum + p.x, 0) / attrData.notePositions.length;
            const centroidY = attrData.notePositions.reduce((sum, p) => sum + p.y, 0) / attrData.notePositions.length;

            // Offset slightly to avoid overlap with notes
            const offsetY = -80;

            const isAttrHighlighted = normalizedQuery
                ? attrLabel.includes(normalizedQuery)
                : false;

            attrNodes.push({
                id: attrData.id,
                type: 'attribute',
                position: { x: centroidX, y: centroidY + offsetY },
                data: { label: attrLabel, highlighted: isAttrHighlighted }
            });
        });

        return {
            nodes: [...noteNodes, ...attrNodes],
            edges: edges,
        };
    }
};

const useStore = create<AppState>((set) => ({
    rawNotes: {},
    manualEdges: [],
    nodes: [],
    edges: [],
    viewMode: 'manual',
    theme: 'light', // default
    editingNoteId: null,
    searchQuery: '',

    setSearchQuery: (query) => {
        set((state) => {
            const { nodes, edges } = syncView(state.rawNotes, state.manualEdges, state.viewMode, query);
            return { searchQuery: query, nodes, edges };
        });
    },

    setEditingNote: (id) => set({ editingNoteId: id }),

    setTheme: (theme) => {
        set({ theme });
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    },

    setViewMode: (mode) => {
        set((state) => {
            const { nodes, edges } = syncView(state.rawNotes, state.manualEdges, mode, state.searchQuery);
            return { viewMode: mode, nodes, edges };
        });
    },

    addNote: (title, attributes = []) => {
        const id = uuidv4();
        // Position new nodes at approximate screen center
        // Using window dimensions as a fallback for center positioning
        const centerX = typeof window !== 'undefined' ? window.innerWidth / 2 - 60 : 400;
        const centerY = typeof window !== 'undefined' ? window.innerHeight / 2 - 30 : 300;

        const newNote: NoteData = {
            id,
            title,
            content: '', // Start empty
            attributes,
            color: getRandomColor(),
            shape: 'stadium', // Default shape
            x: centerX,
            y: centerY,
        };

        set((state) => {
            const newRawNotes = { ...state.rawNotes, [id]: newNote };
            const { nodes, edges } = syncView(newRawNotes, state.manualEdges, state.viewMode, state.searchQuery);
            return { rawNotes: newRawNotes, nodes, edges };
        });
    },

    updateNote: (id, data) => {
        set((state) => {
            const currentNote = state.rawNotes[id];
            if (!currentNote) return {};

            const updatedNote = { ...currentNote, ...data };
            const newRawNotes = { ...state.rawNotes, [id]: updatedNote };

            // Should strictly update view if needed, but for Position changes handled by onNodesChange,
            // we might be double updating. However, updateNote is for data/content updates usually.
            const { nodes, edges } = syncView(newRawNotes, state.manualEdges, state.viewMode, state.searchQuery);
            return { rawNotes: newRawNotes, nodes, edges };
        });
    },

    updateEdge: (id, data) => {
        set((state) => {
            if (state.viewMode !== 'manual') return {};

            const newManualEdges = state.manualEdges.map(edge => {
                if (edge.id === id) {
                    return { ...edge, ...data };
                }
                return edge;
            });

            // Sync view
            const { nodes, edges } = syncView(state.rawNotes, newManualEdges, state.viewMode, state.searchQuery);
            return { manualEdges: newManualEdges, nodes, edges };
        });
    },

    onNodesChange: (changes: NodeChange[]) => {
        set((state) => {
            // 1. Update React Flow Nodes state
            const newNodes = applyNodeChanges(changes, state.nodes) as AppNode[];

            // 2. Sync position back to rawNotes if the node is a Note
            const newRawNotes = { ...state.rawNotes };
            let hasRawUpdates = false;

            changes.forEach(change => {
                if (change.type === 'position' && change.position) {
                    // Check if it's a note node
                    if (state.rawNotes[change.id]) {
                        newRawNotes[change.id] = {
                            ...newRawNotes[change.id],
                            x: change.position.x,
                            y: change.position.y
                        };
                        hasRawUpdates = true;
                    }
                } else if (change.type === 'remove') {
                    // Handle deletion
                    if (state.rawNotes[change.id]) {
                        delete newRawNotes[change.id];
                        hasRawUpdates = true;
                    }
                }
            });

            if (hasRawUpdates) {
                // For removals (or position updates if you want total consistency), 
                // syncView ensures derived state (edges, attribute nodes) is updated.
                const { nodes, edges } = syncView(newRawNotes, state.manualEdges, state.viewMode, state.searchQuery);
                return {
                    nodes,
                    edges,
                    rawNotes: newRawNotes
                };
            }

            return {
                nodes: newNodes,
                rawNotes: state.rawNotes
            };
        });
    },

    onEdgesChange: (changes: EdgeChange[]) => {
        set((state) => {
            // Apply changes to view edges
            const newEdges = applyEdgeChanges(changes, state.edges);

            // If in manual mode, sync deletions back to manualEdges
            if (state.viewMode === 'manual') {
                return { edges: newEdges, manualEdges: newEdges };
            }

            return { edges: newEdges };
        });
    },

    onConnect: (connection) => {
        set((state) => {
            if (state.viewMode !== 'manual') return {}; // Only allow manual connections in manual mode

            const newEdges = addEdge(connection, state.edges);
            return {
                edges: newEdges,
                manualEdges: newEdges // Persist
            };
        });
    },

    loadProject: (notes, edges) => {
        set((state) => {
            const { nodes: viewNodes, edges: viewEdges } = syncView(notes, edges, state.viewMode, state.searchQuery);
            return {
                rawNotes: notes,
                manualEdges: edges,
                nodes: viewNodes,
                edges: viewEdges,
            };
        });
    },

    alignConnectedNotes: (attributeLabel) => {
        set((state) => {
            // Find all notes that have this attribute
            const normalizedLabel = attributeLabel.trim().toLowerCase();
            const matchingNotes = Object.values(state.rawNotes).filter(note =>
                note.attributes.some(attr => attr.trim().toLowerCase() === normalizedLabel)
            );

            if (matchingNotes.length === 0) return {};

            // Calculate base position (average X of matching notes)
            const avgX = matchingNotes.reduce((sum, n) => sum + (n.x || 0), 0) / matchingNotes.length;

            // Space notes vertically
            const spacing = 120;
            const startY = 100;

            // Update note positions
            const newRawNotes = { ...state.rawNotes };
            matchingNotes.forEach((note, index) => {
                newRawNotes[note.id] = {
                    ...note as NoteData,
                    x: avgX,
                    y: startY + (index * spacing),
                };
            });

            // Re-sync view
            const { nodes, edges } = syncView(newRawNotes, state.manualEdges, state.viewMode, state.searchQuery);
            return { rawNotes: newRawNotes, nodes, edges };
        });
    },
}));

export default useStore;
