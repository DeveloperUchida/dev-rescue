import * as vscode from 'vscode';
import { DevTask, scanTasks } from './taskScanner';

export class TaskTreeProvider implements vscode.TreeDataProvider<DevTask> {

    private readonly _onDidChangeTreeData =
        new vscode.EventEmitter<DevTask | undefined | void>();

    readonly onDidChangeTreeData =
        this._onDidChangeTreeData.event;

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    async getChildren(): Promise<DevTask[]> {
        return await scanTasks();
    }

    getTreeItem(task: DevTask): vscode.TreeItem {

        const item = new vscode.TreeItem(
            task.message,
            vscode.TreeItemCollapsibleState.None
        );

        item.description =
            `${task.priority ?? ''} ${task.type} • ${vscode.workspace.asRelativePath(task.file)}:${task.line + 1}`.trim();

        item.command = {
            command: 'dev-rescue.openTask',
            title: 'Open Task',
            arguments: [task]
        };

        return item;
    }
}