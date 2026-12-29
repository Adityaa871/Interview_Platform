import Editor from "@monaco-editor/react";
import { Braces, Loader2Icon, PlayIcon } from "lucide-react";
import { LANGUAGE_CONFIG } from "../data/problems";

function CodeEditorPanel({
  selectedLanguage,
  code,
  isRunning,
  onLanguageChange,
  onCodeChange,
  onRunCode,
  readOnly = false,
  status,
}) {
  return (
    <div className="h-full bg-[#0e0e0e] flex flex-col">
      <div className="editor-toolbar">
        <div className="flex items-center gap-3">
          <span className="pane-title"><Braces size={16} /> Editor</span>
          <select aria-label="Programming language" className="select select-sm" value={selectedLanguage} onChange={onLanguageChange} disabled={isRunning}>
            {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => (
              <option key={key} value={key}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary btn-sm gap-2" disabled={isRunning || readOnly} onClick={onRunCode}>
          {isRunning ? (
            <>
              <Loader2Icon className="size-4 animate-spin" />
              Running...
            </>
          ) : (
            <>
              <PlayIcon className="size-4" />
              Run Code
            </>
          )}
        </button>
        {status && <span role="status" className="text-xs">{status}</span>}
      </div>

      <div className="flex-1 min-h-0">
        <Editor
          height={"100%"}
          language={LANGUAGE_CONFIG[selectedLanguage].monacoLang}
          value={code}
          onChange={onCodeChange}
          theme="talent-black"
          beforeMount={(monaco) => monaco.editor.defineTheme("talent-black", {
            base: "vs-dark",
            inherit: true,
            rules: [],
            colors: {
              "editor.background": "#0e0e0e",
              "editorLineNumber.foreground": "#88817c",
              "editor.lineHighlightBackground": "#1b1817",
              "editor.selectionBackground": "#614034",
            },
          })}
          options={{
            readOnly,
            fontSize: 16,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 14 },
            minimap: { enabled: false },
          }}
        />
      </div>
    </div>
  );
}
export default CodeEditorPanel;
