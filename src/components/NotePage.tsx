import { useState, useEffect } from 'react';
import useStore from '../store/useStore';
import { X, Save, Plus, Tag } from 'lucide-react';

const NotePage: React.FC = () => {
    const { editingNoteId, setEditingNote, rawNotes, updateNote } = useStore();

    const note = editingNoteId ? rawNotes[editingNoteId] : null;

    const [content, setContent] = useState('');
    const [title, setTitle] = useState('');
    const [attributes, setAttributes] = useState<string[]>([]);
    const [newAttribute, setNewAttribute] = useState('');

    useEffect(() => {
        if (note) {
            setContent(note.content || '');
            setTitle(note.title || '');
            setAttributes(note.attributes || []);
        }
    }, [note]);

    if (!editingNoteId || !note) return null;

    const handleSave = () => {
        updateNote(editingNoteId, { content, title, attributes });
    };

    const handleClose = () => {
        handleSave(); // Auto save on close
        setEditingNote(null);
    };

    const handleAddAttribute = () => {
        const trimmed = newAttribute.trim();
        if (trimmed && !attributes.includes(trimmed)) {
            setAttributes([...attributes, trimmed]);
            setNewAttribute('');
        }
    };

    const handleRemoveAttribute = (attr: string) => {
        setAttributes(attributes.filter(a => a !== attr));
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddAttribute();
        }
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                className="w-full max-w-4xl h-[85vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden glass-panel"
                style={{ backgroundColor: 'var(--color-bg-primary)' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--color-surface-border)]">
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="text-2xl font-bold bg-transparent focus:outline-none w-full text-[var(--color-text-primary)]"
                        placeholder="Note Title"
                    />
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSave}
                            className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="Save"
                        >
                            <Save size={24} />
                        </button>
                        <button
                            onClick={handleClose}
                            className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                            title="Close"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Attributes Section */}
                <div className="px-4 py-3 border-b border-[var(--color-surface-border)] bg-[var(--color-surface)]/30">
                    <div className="flex items-center gap-2 mb-2">
                        <Tag size={16} className="text-gray-400" />
                        <span className="text-xs uppercase font-semibold text-gray-400">Attributes</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-2">
                        {attributes.map((attr, idx) => (
                            <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                            >
                                {attr}
                                <button
                                    onClick={() => handleRemoveAttribute(attr)}
                                    className="ml-1 hover:text-red-500 transition-colors"
                                    title="Remove attribute"
                                >
                                    <X size={14} />
                                </button>
                            </span>
                        ))}
                        {attributes.length === 0 && (
                            <span className="text-gray-400 text-sm italic">No attributes</span>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <input
                            value={newAttribute}
                            onChange={(e) => setNewAttribute(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="flex-1 px-3 py-1.5 text-sm bg-white dark:bg-[#2a2a3e] border border-[var(--color-surface-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-[#1a1a2e] dark:text-white placeholder:text-gray-400"
                            placeholder="Add new attribute..."
                        />
                        <button
                            onClick={handleAddAttribute}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                        >
                            <Plus size={16} />
                            Add
                        </button>
                    </div>
                </div>

                {/* Editor Content */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Writing Area */}
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="flex-1 resize-none p-6 bg-transparent focus:outline-none text-[var(--color-text-primary)] leading-7 font-mono text-base"
                        placeholder="# Start writing your note here..."
                    />
                </div>
            </div>
        </div>
    );
};

export default NotePage;

