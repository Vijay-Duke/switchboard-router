"use client";

import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";

// Load the editor and its workers from the app, including offline CLI installs.
// The prebuilt CDN bundle ignores the app's DOMPurify dependency.
globalThis.MonacoEnvironment = {
  getWorker(_moduleId, label) {
    if (label === "json") {
      return new Worker(new URL("monaco-editor/language/json/json.worker.js", import.meta.url));
    }
    return new Worker(new URL("monaco-editor/editor/editor.worker.js", import.meta.url));
  },
};
loader.config({ monaco });

export default Editor;
