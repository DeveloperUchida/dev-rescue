import * as vscode from 'vscode';
import { TaskTreeProvider } from './tasks/taskTreeProvider';
import { DevTask } from './tasks/taskScanner';

export function activate(context: vscode.ExtensionContext) {

	console.log('Dev Rescue is now active! 🚑');

	// TODO / BUG / FIXME の一覧を管理するProvider
	const taskProvider = new TaskTreeProvider();

	// VS CodeのTreeViewに登録
	context.subscriptions.push(
		vscode.window.registerTreeDataProvider(
			'devRescueTasks',
			taskProvider
		)
	);

	// タスク一覧を再読み込み
	context.subscriptions.push(
		vscode.commands.registerCommand(
			'dev-rescue.refreshTasks',
			() => {
				taskProvider.refresh();
			}
		)
	);

	// タスクをクリックしたら該当ファイル・行へ移動
	context.subscriptions.push(
		vscode.commands.registerCommand(
			'dev-rescue.openTask',
			async (task: DevTask) => {

				const document =
					await vscode.workspace.openTextDocument(task.file);

				const editor =
					await vscode.window.showTextDocument(document);

				const position =
					new vscode.Position(task.line, 0);

				editor.selection =
					new vscode.Selection(position, position);

				editor.revealRange(
					new vscode.Range(position, position),
					vscode.TextEditorRevealType.InCenter
				);
			}
		)
	);
}

export function deactivate() { }