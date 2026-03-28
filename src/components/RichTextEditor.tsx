"use client";

import { useEffect, useRef } from "react";

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

function normalizeHtml(value: string) {
  return value
    .replace(/<br>/gi, "<br />")
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ");
}

export function RichTextEditor({ value, onChange, placeholder, className }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastEmittedRef = useRef("");

  useEffect(() => {
    if (!editorRef.current) {
      return;
    }
    const nextValue = value || "";
    const isFocused = document.activeElement === editorRef.current;
    if (isFocused) {
      return;
    }
    if (editorRef.current.innerHTML !== nextValue) {
      lastEmittedRef.current = nextValue;
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const emitChange = () => {
    const html = normalizeHtml(editorRef.current?.innerHTML || "");
    if (html === lastEmittedRef.current) {
      return;
    }
    lastEmittedRef.current = html;
    onChange(html);
  };

  const applyCommand = (
    command:
      | "bold"
      | "italic"
      | "underline"
      | "insertUnorderedList"
      | "insertOrderedList"
      | "justifyLeft"
      | "justifyCenter"
      | "justifyRight"
      | "justifyFull",
  ) => {
    editorRef.current?.focus();
    document.execCommand(command);
    emitChange();
  };

  const clearFormatting = () => {
    editorRef.current?.focus();
    document.execCommand("removeFormat");
    document.execCommand("formatBlock", false, "div");
    emitChange();
  };

  const isInsideListItem = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      return false;
    }
    let node: Node | null = selection.anchorNode;
    if (node?.nodeType === Node.TEXT_NODE) {
      node = node.parentNode;
    }
    while (node) {
      if (node instanceof HTMLElement && node.tagName.toLowerCase() === "li") {
        return true;
      }
      if (node === editorRef.current) {
        break;
      }
      node = node.parentNode;
    }
    return false;
  };

  return (
    <div className="group space-y-1">
      <div className="pointer-events-none max-h-0 -translate-y-1 overflow-hidden opacity-0 transition-all duration-200 ease-out group-focus-within:pointer-events-auto group-focus-within:max-h-10 group-focus-within:translate-y-0 group-focus-within:opacity-100">
        <div className="flex flex-wrap gap-2 pb-1 text-xs">
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("bold"); }} className="rounded bg-[#173B64] px-2 py-1 font-bold text-white">B</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("italic"); }} className="rounded bg-[#173B64] px-2 py-1 italic text-white">I</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("underline"); }} className="rounded bg-[#173B64] px-2 py-1 underline text-white">U</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("insertUnorderedList"); }} className="rounded bg-[#173B64] px-2 py-1 font-semibold text-white">• List</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("insertOrderedList"); }} className="rounded bg-[#173B64] px-2 py-1 font-semibold text-white">1. List</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("justifyLeft"); }} className="rounded bg-[#173B64] px-2 py-1 font-semibold text-white">Left</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("justifyCenter"); }} className="rounded bg-[#173B64] px-2 py-1 font-semibold text-white">Center</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("justifyRight"); }} className="rounded bg-[#173B64] px-2 py-1 font-semibold text-white">Right</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); applyCommand("justifyFull"); }} className="rounded bg-[#173B64] px-2 py-1 font-semibold text-white">Justify</button>
          <button type="button" onMouseDown={(event) => { event.preventDefault(); clearFormatting(); }} className="rounded bg-slate-500 px-2 py-1 font-semibold text-white">Default</button>
        </div>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder || ""}
        onInput={() => emitChange()}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            if (isInsideListItem()) {
              return;
            }
            event.preventDefault();
            document.execCommand("insertLineBreak");
            emitChange();
            return;
          }

          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
            event.preventDefault();
            applyCommand("bold");
          }
          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "i") {
            event.preventDefault();
            applyCommand("italic");
          }
          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "u") {
            event.preventDefault();
            applyCommand("underline");
          }
          if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "7") {
            event.preventDefault();
            applyCommand("insertOrderedList");
          }
          if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "8") {
            event.preventDefault();
            applyCommand("insertUnorderedList");
          }
        }}
        className={`${className || "input min-h-20"} rich-text-editor`}
      />
    </div>
  );
}
