import type { Node } from '@xyflow/react';

// --- Persistent Domain Model ---

// --- Persistent Domain Model ---

export type NoteShape = 'rectangle' | 'diamond' | 'stadium';

export interface NoteData {
    id: string; // Add explicit ID in data for easier access
    title: string;
    content: string; // Markdown content
    attributes: string[]; // List of attribute labels
    color: string;
    shape: NoteShape; // New shape property
    // Position is stored separately or here? 
    // Usually position is part of React Flow node, but if we want to persist it independent of view, 
    // we should store it. For now, we'll sync with Node.
    x?: number;
    y?: number;
}

// --- React Flow View Model ---

// Data passed to the React Flow Node Component
// Note: This matches what the custom component expects in `props.data`
export interface NoteNodeData extends Record<string, unknown> {
    label: string; // Display title
    color: string;
    shape: NoteShape;
    attributeIds?: string[]; // Kept for potential compatibility or usage in component
    highlighted?: boolean; // For search highlighting
}

export interface AttributeNodeData extends Record<string, unknown> {
    label: string;
    highlighted?: boolean; // For search highlighting
}

export type NoteNode = Node<NoteNodeData, 'note'>;
export type AttributeNode = Node<AttributeNodeData, 'attribute'>;

export type AppNode = NoteNode | AttributeNode;

