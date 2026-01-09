// ローカルファイルへの保存・読み込みユーティリティ
// Local file persistence utility

import type { NoteData } from '../types';
import type { Edge } from '@xyflow/react';

// プロジェクトデータの型定義
export interface ProjectData {
    version: string;
    name: string;
    createdAt: string;
    updatedAt: string;
    notes: Record<string, NoteData>;
    manualEdges: Edge[];
}

// 現在のプロジェクトデータを生成
export const createProjectData = (
    name: string,
    notes: Record<string, NoteData>,
    manualEdges: Edge[]
): ProjectData => ({
    version: '1.0.0',
    name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    notes,
    manualEdges,
});

// JSONファイルとしてダウンロード保存
export const saveProjectToFile = async (
    projectData: ProjectData
): Promise<void> => {
    const json = JSON.stringify(projectData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });

    // File System Access API が使える場合
    if ('showSaveFilePicker' in window) {
        try {
            const handle = await (window as any).showSaveFilePicker({
                suggestedName: `${projectData.name || 'webify-project'}.json`,
                types: [{
                    description: 'Webify Project',
                    accept: { 'application/json': ['.json'] },
                }],
            });
            const writable = await handle.createWritable();
            await writable.write(blob);
            await writable.close();
            return;
        } catch (err: any) {
            // ユーザーがキャンセルした場合
            if (err.name === 'AbortError') return;
            throw err;
        }
    }

    // フォールバック: ダウンロードリンクを使用
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectData.name || 'webify-project'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

// ローカルファイルからプロジェクトを読み込み
export const loadProjectFromFile = async (): Promise<ProjectData | null> => {
    // File System Access API が使える場合
    if ('showOpenFilePicker' in window) {
        try {
            const [handle] = await (window as any).showOpenFilePicker({
                types: [{
                    description: 'Webify Project',
                    accept: { 'application/json': ['.json'] },
                }],
            });
            const file = await handle.getFile();
            const text = await file.text();
            return JSON.parse(text) as ProjectData;
        } catch (err: any) {
            if (err.name === 'AbortError') return null;
            throw err;
        }
    }

    // フォールバック: input要素を使用
    return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) {
                resolve(null);
                return;
            }
            const text = await file.text();
            resolve(JSON.parse(text) as ProjectData);
        };
        input.click();
    });
};
