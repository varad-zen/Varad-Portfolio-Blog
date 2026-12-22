"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  placeholder as cmPlaceholder,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import {
  acceptCompletion,
  autocompletion,
  Completion,
  CompletionContext,
  CompletionResult,
  snippetCompletion,
  completionKeymap,
} from "@codemirror/autocomplete";
import { AUTOCOMPLETE_WORDS } from "@/lib/editor/dictionary";

export interface StarkEditorHandle {
  insertAtCursor: (text: string) => void;
  wrapSelection: (before: string, after: string, fallbackText?: string) => void;
  focus: () => void;
}

interface StarkMarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onCursorStats?: (stats: { line: number; col: number }) => void;
}

// Slash commands: typing `/` opens VS Code-style Markdown snippet suggestions
const SLASH_COMPLETIONS: Completion[] = [
  snippetCompletion("## ${Section Heading}\n", {
    label: "/h2",
    displayLabel: "/h2  Heading 2",
    detail: "## Section",
    type: "keyword",
    boost: 99,
  }),
  snippetCompletion("### ${Subheading}\n", {
    label: "/h3",
    displayLabel: "/h3  Heading 3",
    detail: "### Subhead",
    type: "keyword",
    boost: 95,
  }),
  snippetCompletion("# ${Post Title}\n", {
    label: "/h1",
    displayLabel: "/h1  Heading 1",
    detail: "# Title",
    type: "keyword",
    boost: 92,
  }),
  snippetCompletion("**${bold text}**", {
    label: "/bold",
    displayLabel: "/bold  Bold text",
    detail: "** **",
    type: "keyword",
    boost: 98,
  }),
  snippetCompletion("*${italic text}*", {
    label: "/italic",
    displayLabel: "/italic  Italic text",
    detail: "* *",
    type: "keyword",
    boost: 94,
  }),
  snippetCompletion("```${ts}\n${// code}\n```", {
    label: "/code",
    displayLabel: "/code  Code block",
    detail: "```lang",
    type: "function",
    boost: 96,
  }),
  snippetCompletion("`${inline_code}`", {
    label: "/inline",
    displayLabel: "/inline  Inline code",
    detail: "`code`",
    type: "function",
    boost: 90,
  }),
  snippetCompletion("![${Caption}](${https://})", {
    label: "/image",
    displayLabel: "/image  Embed image",
    detail: "![alt](url)",
    type: "variable",
    boost: 93,
  }),
  snippetCompletion("[${Link label}](${https://})", {
    label: "/link",
    displayLabel: "/link  Markdown link",
    detail: "[text](url)",
    type: "variable",
    boost: 88,
  }),
  snippetCompletion("> ${Key insight or quote}\n", {
    label: "/quote",
    displayLabel: "/quote  Blockquote",
    detail: "> quote",
    type: "text",
    boost: 89,
  }),
  snippetCompletion("- ${First point}\n- ${Second point}", {
    label: "/list",
    displayLabel: "/list  Bullet list",
    detail: "- item",
    type: "text",
    boost: 87,
  }),
  snippetCompletion("## ${00:00} — ${Chapter Title}\n${Notes for this chapter...}\n", {
    label: "/chapter",
    displayLabel: "/chapter  Vlog chapter note",
    detail: "timecode",
    type: "class",
    boost: 91,
  }),
  snippetCompletion("\n---\n", {
    label: "/divider",
    displayLabel: "/divider  Horizontal rule",
    detail: "---",
    type: "text",
    boost: 80,
  }),
];

function formatNowTime(): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

function formatNowDate(): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date());
}

function slashCommandSource(context: CompletionContext): CompletionResult | null {
  const match = context.matchBefore(/(?:^|[\s([{-])\/[a-z0-9_-]*/i);
  if (!match) return null;

  const slashIdx = match.text.lastIndexOf("/");
  const from = match.from + slashIdx;

  const currentTime = formatNowTime();
  const currentDate = formatNowDate();

  const dynamicTimeCompletions: Completion[] = [
    {
      label: "/time",
      displayLabel: `/time  Current time (${currentTime})`,
      detail: "LIVE",
      type: "constant",
      boost: 100,
      apply: (view, _completion, start, end) => {
        const liveTime = formatNowTime();
        view.dispatch({
          changes: { from: start, to: end, insert: liveTime },
          selection: { anchor: start + liveTime.length },
        });
      },
    },
    {
      label: "/date",
      displayLabel: `/date  Today's date (${currentDate})`,
      detail: "LIVE",
      type: "constant",
      boost: 97,
      apply: (view, _completion, start, end) => {
        const liveDate = formatNowDate();
        view.dispatch({
          changes: { from: start, to: end, insert: liveDate },
          selection: { anchor: start + liveDate.length },
        });
      },
    },
    {
      label: "/now",
      displayLabel: `/now  Date & time`,
      detail: currentTime,
      type: "constant",
      boost: 96,
      apply: (view, _completion, start, end) => {
        const stamp = `${formatNowDate()} · ${formatNowTime()}`;
        view.dispatch({
          changes: { from: start, to: end, insert: stamp },
          selection: { anchor: start + stamp.length },
        });
      },
    },
  ];

  return {
    from,
    options: [...dynamicTimeCompletions, ...SLASH_COMPLETIONS],
    validFor: /^\/[a-z0-9_-]*$/i,
  };
}

function wordCompletionSource(context: CompletionContext): CompletionResult | null {
  // Don't collide with slash commands
  const slashCheck = context.matchBefore(/(?:^|\s)\/[a-z0-9_-]*/i);
  if (slashCheck) return null;

  const word = context.matchBefore(/[A-Za-z][A-Za-z0-9_.-]{1,}/);
  if (!word) return null;
  if (word.from === word.to && !context.explicit) return null;
  if (word.text.length < 2 && !context.explicit) return null;

  const query = word.text.toLowerCase();

  // Gather unique words already in the document
  const docText = context.state.doc.toString();
  const docWords = new Set<string>();
  const tokenMatches = docText.match(/[A-Za-z][A-Za-z0-9_.-]{2,}/g) ?? [];
  for (const token of tokenMatches) {
    if (token.toLowerCase() !== query) {
      docWords.add(token);
    }
  }

  const seen = new Set<string>();
  const options: Completion[] = [];

  // 1. Dictionary prefix matches first
  for (const w of AUTOCOMPLETE_WORDS) {
    const lower = w.toLowerCase();
    if (lower !== query && lower.startsWith(query) && !seen.has(lower)) {
      seen.add(lower);
      options.push({
        label: w,
        detail: "word",
        type: "text",
        boost: 20,
      });
    }
  }

  // 2. Document words prefix matches
  for (const w of docWords) {
    const lower = w.toLowerCase();
    if (lower.startsWith(query) && !seen.has(lower)) {
      seen.add(lower);
      options.push({
        label: w,
        detail: "doc",
        type: "variable",
        boost: 15,
      });
    }
  }

  // 3. Dictionary substring fallback if few prefix matches
  if (options.length < 6 && query.length >= 3) {
    for (const w of AUTOCOMPLETE_WORDS) {
      const lower = w.toLowerCase();
      if (lower.includes(query) && !seen.has(lower)) {
        seen.add(lower);
        options.push({
          label: w,
          detail: "word",
          type: "text",
          boost: 5,
        });
      }
      if (options.length >= 16) break;
    }
  }

  if (options.length === 0) return null;

  return {
    from: word.from,
    options: options.slice(0, 14),
    validFor: /^[A-Za-z][A-Za-z0-9_.-]*$/,
  };
}

const starkTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "#121110",
      color: "#F2EFE9",
      height: "100%",
      fontFamily: "var(--font-jetbrains-mono), ui-monospace, monospace",
      fontSize: "12.5px",
      lineHeight: "20px",
    },
    ".cm-scroller": {
      overflow: "auto",
      fontFamily: "var(--font-jetbrains-mono), ui-monospace, monospace",
      paddingTop: "10px",
      paddingBottom: "24px",
    },
    ".cm-content": {
      caretColor: "#E5A93C",
      padding: "0 14px 0 10px",
    },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "#E5A93C",
      borderLeftWidth: "2px",
    },
    ".cm-gutters": {
      backgroundColor: "#121110",
      color: "#5E5A53",
      borderRight: "1px solid #322F2A",
      minWidth: "40px",
      userSelect: "none",
    },
    ".cm-lineNumbers .cm-gutterElement": {
      padding: "0 10px 0 8px",
      fontVariantNumeric: "tabular-nums",
      fontSize: "11px",
    },
    ".cm-activeLine": {
      backgroundColor: "rgba(242, 239, 233, 0.03)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "rgba(229, 169, 60, 0.08)",
      color: "#E5A93C",
    },
    "&.cm-focused .cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(194, 69, 14, 0.35)",
    },
    ".cm-placeholder": {
      color: "#5E5A53",
      fontStyle: "normal",
    },
    // VS Code-style Stark Autocomplete Tooltip
    ".cm-tooltip": {
      backgroundColor: "#191816",
      border: "1px solid #4D4840",
      borderRadius: "0px",
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.55)",
      fontFamily: "var(--font-jetbrains-mono), ui-monospace, monospace",
      fontSize: "11.5px",
    },
    ".cm-tooltip.cm-tooltip-autocomplete": {
      minWidth: "240px",
    },
    ".cm-tooltip.cm-tooltip-autocomplete > ul": {
      maxHeight: "220px",
    },
    ".cm-tooltip-autocomplete ul li": {
      padding: "5px 10px",
      color: "#F2EFE9",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "12px",
      borderLeft: "2px solid transparent",
    },
    ".cm-tooltip-autocomplete ul li[aria-selected]": {
      backgroundColor: "#22201D",
      color: "#E5A93C",
      borderLeft: "2px solid #E5A93C",
    },
    ".cm-completionDetail": {
      color: "#9C968B",
      fontSize: "10px",
      fontStyle: "normal",
      marginLeft: "auto",
      textTransform: "uppercase",
    },
    ".cm-completionMatchedText": {
      color: "#F06A35",
      textDecoration: "none",
      fontWeight: "600",
    },
    ".cm-completionIcon": {
      display: "none",
    },
  },
  { dark: true }
);

export const StarkMarkdownEditor = forwardRef<
  StarkEditorHandle,
  StarkMarkdownEditorProps
>(function StarkMarkdownEditor(
  { value, onChange, onSaveDraft, onPublish, onCursorStats },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onSaveRef = useRef(onSaveDraft);
  const onPublishRef = useRef(onPublish);
  const onCursorStatsRef = useRef(onCursorStats);

  onChangeRef.current = onChange;
  onSaveRef.current = onSaveDraft;
  onPublishRef.current = onPublish;
  onCursorStatsRef.current = onCursorStats;

  useImperativeHandle(ref, () => ({
    insertAtCursor(text: string) {
      const view = viewRef.current;
      if (!view) return;
      const { from, to } = view.state.selection.main;
      view.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + text.length },
      });
      view.focus();
    },
    wrapSelection(before: string, after: string, fallbackText = "text") {
      const view = viewRef.current;
      if (!view) return;
      const { from, to } = view.state.selection.main;
      const selected = view.state.sliceDoc(from, to) || fallbackText;
      const inserted = `${before}${selected}${after}`;
      view.dispatch({
        changes: { from, to, insert: inserted },
        selection: {
          anchor: from + before.length,
          head: from + before.length + selected.length,
        },
      });
      view.focus();
    },
    focus() {
      viewRef.current?.focus();
    },
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers({
          formatNumber: (n) => String(n).padStart(2, "0"),
        }),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        markdown(),
        EditorView.lineWrapping,
        cmPlaceholder(
          "# Start writing your daily log...\nType / for Markdown commands (/h2, /bold, /code, /image) or start typing words for autocomplete."
        ),
        autocompletion({
          override: [slashCommandSource, wordCompletionSource],
          activateOnTyping: true,
          maxRenderedOptions: 14,
          defaultKeymap: true,
        }),
        keymap.of([
          {
            key: "Mod-s",
            preventDefault: true,
            run: () => {
              onSaveRef.current();
              return true;
            },
          },
          {
            key: "Mod-Enter",
            preventDefault: true,
            run: () => {
              onPublishRef.current();
              return true;
            },
          },
          {
            key: "Tab",
            run: acceptCompletion,
          },
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
          if (update.selectionSet || update.docChanged) {
            const head = update.state.selection.main.head;
            const lineInfo = update.state.doc.lineAt(head);
            onCursorStatsRef.current?.({
              line: lineInfo.number,
              col: head - lineInfo.from + 1,
            });
          }
        }),
        starkTheme,
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external document switches (e.g., clicking a file in ARCHIVE_TREE)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={containerRef}
      className="flex-1 min-h-0 overflow-hidden stark-scroll"
    />
  );
});
