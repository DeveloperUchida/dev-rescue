import * as vscode from 'vscode';

export type DevTaskType = 'TODO' | 'BUG' | 'FIXME';

export interface DevTask {
    type: DevTaskType;
    priority?: 'P0' | 'P1' | 'P2' | 'P3';
    message: string;
    file: vscode.Uri;
    line: number;
}
export async function scanTasks(): Promise<DevTask[]> {
    const tasks: DevTask[] = [];


    const files = await vscode.workspace.findFiles(
        '**/*.{ts,tsx,js,jsx,cs,dart,php,java,py,go,c,cpp,h,hpp}',
        '**/{node_modules,vendor,Library,Temp,Obj,Build,Builds,dist,out}/**'
    );

    const pattern = /\b(TODO|BUG|FIXME)(?:\[(P[0-3])\])?:\s*(.+)/;

    for (const file of files) {
        const document = await vscode.workspace.openTextDocument(file);

        for (let lineNumber = 0; lineNumber < document.lineCount; lineNumber++) {
            const line = document.lineAt(lineNumber);
            const match = line.text.match(pattern);

            if (!match) {
                continue;
            }

            tasks.push({
                type: match[1] as DevTaskType,
                priority: match[2] as DevTask['priority'],
                message: match[3].trim(),
                file,
                line: lineNumber
            });
        }
    }

    return tasks;
}