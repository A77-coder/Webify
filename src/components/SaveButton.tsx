// 保存ボタンコンポーネント
// Save button component positioned above zoom controls

import { useState } from 'react';
import { FolderOpen, Download, Upload } from 'lucide-react';
import useStore from '../store/useStore';
import { saveProjectToFile, loadProjectFromFile, createProjectData } from '../utils/persistence';

const SaveButton: React.FC = () => {
    const { rawNotes, manualEdges, theme } = useStore();
    const [isOpen, setIsOpen] = useState(false);
    const [projectName, setProjectName] = useState('My Project');

    // Zustand store にプロジェクト読み込み機能を追加する必要あり
    const loadProject = useStore((state) => state.loadProject);

    const handleSave = async () => {
        const projectData = createProjectData(projectName, rawNotes, manualEdges);
        await saveProjectToFile(projectData);
        setIsOpen(false);
    };

    const handleLoad = async () => {
        const projectData = await loadProjectFromFile();
        if (projectData) {
            loadProject(projectData.notes, projectData.manualEdges);
            setProjectName(projectData.name || 'Loaded Project');
        }
        setIsOpen(false);
    };

    return (
        <div className="absolute bottom-40 left-4 z-10">
            {/* メインボタン */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-10 h-10 rounded-lg shadow-lg flex items-center justify-center
                    transition-all duration-200 hover:scale-105
                    ${theme === 'dark'
                        ? 'bg-[#2a2a3e] text-white border border-white/10'
                        : 'bg-white text-[#1a1a2e] border border-gray-200'}
                `}
                title="Project Options"
            >
                <FolderOpen size={20} />
            </button>

            {/* ドロップダウンメニュー */}
            {isOpen && (
                <div
                    className={`
                        absolute bottom-12 left-0 w-64 rounded-lg shadow-xl p-3 space-y-3
                        ${theme === 'dark'
                            ? 'bg-[#2a2a3e] border border-white/10 text-white'
                            : 'bg-white border border-gray-200 text-[#1a1a2e]'}
                    `}
                >
                    {/* プロジェクト名入力 */}
                    <div>
                        <label className="text-xs font-semibold opacity-60 block mb-1">
                            Project Name
                        </label>
                        <input
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            className={`
                                w-full px-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500/50
                                ${theme === 'dark'
                                    ? 'bg-[#1a1a2e] border-white/10 text-white'
                                    : 'bg-gray-50 border-gray-200 text-[#1a1a2e]'}
                            `}
                            placeholder="Enter project name..."
                        />
                    </div>

                    {/* アクションボタン */}
                    <div className="flex gap-2">
                        <button
                            onClick={handleSave}
                            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                            <Download size={16} />
                            Save
                        </button>
                        <button
                            onClick={handleLoad}
                            className={`
                                flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border
                                ${theme === 'dark'
                                    ? 'border-white/20 hover:bg-white/10'
                                    : 'border-gray-300 hover:bg-gray-100'}
                            `}
                        >
                            <Upload size={16} />
                            Load
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SaveButton;
