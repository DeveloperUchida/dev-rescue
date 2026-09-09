"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate,
  deactivate: () => deactivate
});
module.exports = __toCommonJS(extension_exports);
var vscode3 = __toESM(require("vscode"));

// src/tasks/taskTreeProvider.ts
var vscode2 = __toESM(require("vscode"));

// src/tasks/taskScanner.ts
var vscode = __toESM(require("vscode"));
async function scanTasks() {
  const tasks = [];
  const files = await vscode.workspace.findFiles(
    "**/*.{ts,tsx,js,jsx,cs,dart,php,java,py,go,c,cpp,h,hpp}",
    "**/{node_modules,vendor,Library,Temp,Obj,Build,Builds,dist,out}/**"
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
        type: match[1],
        priority: match[2],
        message: match[3].trim(),
        file,
        line: lineNumber
      });
    }
  }
  return tasks;
}

// src/tasks/taskTreeProvider.ts
var TaskTreeProvider = class {
  _onDidChangeTreeData = new vscode2.EventEmitter();
  onDidChangeTreeData = this._onDidChangeTreeData.event;
  refresh() {
    this._onDidChangeTreeData.fire();
  }
  async getChildren() {
    return await scanTasks();
  }
  getTreeItem(task) {
    const item = new vscode2.TreeItem(
      task.message,
      vscode2.TreeItemCollapsibleState.None
    );
    item.description = `${task.priority ?? ""} ${task.type} \u2022 ${vscode2.workspace.asRelativePath(task.file)}:${task.line + 1}`.trim();
    item.command = {
      command: "dev-rescue.openTask",
      title: "Open Task",
      arguments: [task]
    };
    return item;
  }
};

// src/extension.ts
function activate(context) {
  console.log("Dev Rescue is now active! \u{1F691}");
  const taskProvider = new TaskTreeProvider();
  context.subscriptions.push(
    vscode3.window.registerTreeDataProvider(
      "devRescueTasks",
      taskProvider
    )
  );
  context.subscriptions.push(
    vscode3.commands.registerCommand(
      "dev-rescue.refreshTasks",
      () => {
        taskProvider.refresh();
      }
    )
  );
  context.subscriptions.push(
    vscode3.commands.registerCommand(
      "dev-rescue.openTask",
      async (task) => {
        const document = await vscode3.workspace.openTextDocument(task.file);
        const editor = await vscode3.window.showTextDocument(document);
        const position = new vscode3.Position(task.line, 0);
        editor.selection = new vscode3.Selection(position, position);
        editor.revealRange(
          new vscode3.Range(position, position),
          vscode3.TextEditorRevealType.InCenter
        );
      }
    )
  );
}
function deactivate() {
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate
});
//# sourceMappingURL=extension.js.map
