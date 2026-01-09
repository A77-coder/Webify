import React, { useState } from 'react';
import useStore from '../store/useStore';
import {
    Plus,
    Layout,
    Network,
    Moon,
    Sun,
    ChevronLeft,
    ChevronRight,
    Search
} from 'lucide-react';

const Sidebar: React.FC = () => {
    const {
        viewMode,
        setViewMode,
        theme,
        setTheme,
        addNote,
        searchQuery,
        setSearchQuery
    } = useStore();

    const [collapsed, setCollapsed] = useState(false);
    const [noteContent, setNoteContent] = useState('');
    const [noteAttributes, setNoteAttributes] = useState('');

    const handleAddNote = (e: React.FormEvent) => {
        e.preventDefault();
        // Relaxing validation: allow empty titles for "blank nodes"
        const title = noteContent.trim() || '';

        const attrList = noteAttributes
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);

        addNote(title, attrList);
        setNoteContent('');
        setNoteAttributes('');
    };

    const handleAddBlankNote = () => {
        addNote('', []);
    };

    return (
        <div className={`
            h-full flex flex-col transition-all duration-300 ease-in-out z-20
            glass-panel border-r border-white/20
            ${collapsed ? 'w-16' : 'w-80'}
            text-[var(--color-text-primary)]
        `}>
            {/* Header / Toggle */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--color-surface-border)]">
                {!collapsed && <h1 className="text-xl font-bold tracking-tight">Webify</h1>}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">

                {/* Add Note Section */}
                <section>
                    {!collapsed ? (
                        <div className="space-y-3">
                            <h3 className="text-xs uppercase font-semibold opacity-50">New Note</h3>
                            <form onSubmit={handleAddNote} className="space-y-3">
                                <input
                                    className="w-full px-3 py-2 bg-white dark:bg-[#2a2a3e] border border-[var(--color-surface-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-[#1a1a2e] dark:text-white"
                                    placeholder="Title / Concept"
                                    value={noteContent}
                                    onChange={e => setNoteContent(e.target.value)}
                                />
                                <input
                                    className="w-full px-3 py-2 bg-white dark:bg-[#2a2a3e] border border-[var(--color-surface-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm text-[#1a1a2e] dark:text-white"
                                    placeholder="Attributes (comma sep)"
                                    value={noteAttributes}
                                    onChange={e => setNoteAttributes(e.target.value)}
                                />
                                <div className="flex gap-2">
                                    <button
                                        className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg font-medium transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                                    >
                                        <Plus size={18} />
                                        Add Note
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleAddBlankNote}
                                        className="px-3 bg-white dark:bg-[#2a2a3e] border border-[var(--color-surface-border)] text-[var(--color-text-primary)] hover:bg-black/5 dark:hover:bg-white/10 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-sm"
                                        title="Add Blank Note"
                                    >
                                        <Plus size={18} className="opacity-50" />
                                        Blank
                                    </button>
                                </div>
                            </form>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-3">
                            <button
                                onClick={handleAddNote}
                                className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                                title="Add Note"
                            >
                                <Plus size={20} />
                            </button>
                            <button
                                onClick={handleAddBlankNote}
                                className="w-10 h-10 bg-white dark:bg-[#2a2a3e] border border-[var(--color-surface-border)] text-[var(--color-text-primary)] rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                                title="Add Blank Note"
                            >
                                <Plus size={20} className="opacity-50" />
                            </button>
                        </div>
                    )}
                </section>

                <div className="w-full h-px bg-[var(--color-surface-border)]" />

                {/* View Mode Section */}
                <section className="space-y-2">
                    {!collapsed && <h3 className="text-xs uppercase font-semibold opacity-50">Visual Mode</h3>}

                    <div className={`grid ${collapsed ? 'grid-cols-1 gap-4' : 'grid-cols-2 gap-2'}`}>
                        <button
                            onClick={() => setViewMode('manual')}
                            className={`
                                flex items-center justify-center gap-2 py-2 rounded-lg transition-all border
                                ${viewMode === 'manual'
                                    ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] border-transparent'
                                    : 'border-[var(--color-surface-border)] hover:bg-black/5 dark:hover:bg-white/5'}
                            `}
                            title="Manual Network"
                        >
                            <Layout size={18} />
                            {!collapsed && <span className="text-sm">Manual</span>}
                        </button>
                        <button
                            onClick={() => setViewMode('attribute')}
                            className={`
                                flex items-center justify-center gap-2 py-2 rounded-lg transition-all border
                                ${viewMode === 'attribute'
                                    ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] border-transparent'
                                    : 'border-[var(--color-surface-border)] hover:bg-black/5 dark:hover:bg-white/5'}
                            `}
                            title="Attribute Network"
                        >
                            <Network size={18} />
                            {!collapsed && <span className="text-sm">Attribute</span>}
                        </button>
                    </div>
                </section>

                <div className="w-full h-px bg-[var(--color-surface-border)]" />

                {/* Attribute Search Section */}
                <section className="space-y-2">
                    {!collapsed && <h3 className="text-xs uppercase font-semibold opacity-50">Search Attributes</h3>}
                    {!collapsed ? (
                        <input
                            className="w-full px-3 py-2 bg-white dark:bg-[#2a2a3e] border border-[var(--color-surface-border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 placeholder:text-gray-400 dark:placeholder:text-gray-500 text-[#1a1a2e] dark:text-white text-sm"
                            placeholder="Search by attribute..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    ) : (
                        <div className="flex justify-center">
                            <Search size={20} className="opacity-50" />
                        </div>
                    )}
                </section>
            </div>

            {/* Footer / Theme */}
            <div className="p-4 border-t border-[var(--color-surface-border)]">
                <button
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-sm font-medium"
                >
                    {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                    {!collapsed && <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>}
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
