import { EditorState, Prec } from '@codemirror/state';
import {
  EditorView, lineNumbers, highlightActiveLine, highlightActiveLineGutter, keymap,
  drawSelection, highlightSpecialChars, placeholder, rectangularSelection
} from '@codemirror/view';
import { bracketMatching, indentUnit, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { tags } from '@lezer/highlight';
import {
  autocompletion, closeBrackets, closeBracketsKeymap, acceptCompletion, completionKeymap
} from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab, insertNewlineAndIndent } from '@codemirror/commands';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';

const pythonColors = HighlightStyle.define([
  { tag: tags.keyword, color: '#c3a6ff', fontWeight: '600' },
  { tag: tags.operator, color: '#78dce8' },
  { tag: tags.typeName, color: '#70e3e7' },
  { tag: tags.special(tags.name), color: '#80cbff' },
  { tag: tags.standard(tags.name), color: '#80cbff' },
  { tag: tags.string, color: '#a6e39b' },
  { tag: [tags.number, tags.bool, tags.null], color: '#ffbf80' },
  { tag: tags.comment, color: '#849b9e', fontStyle: 'italic' },
  { tag: tags.punctuation, color: '#a2bdc8' }
]);

export function mount(field, position, run) {
  const location = view => {
    const head = view.state.selection.main.head;
    const line = view.state.doc.lineAt(head);
    position.textContent = 'Ln ' + line.number + ', Col ' + (head - line.from + 1);
  };
  const view = new EditorView({
    doc: field.value,
    extensions: [
      EditorView.theme({}, { dark: true }),
      EditorView.contentAttributes.of({
        'aria-label': 'Python editor', 'aria-multiline': 'true', 'aria-describedby': 'editor-keys',
        'autocapitalize': 'off', 'autocorrect': 'off', 'spellcheck': 'false'
      }),
      lineNumbers(), highlightActiveLineGutter(), highlightActiveLine(), drawSelection(),
      history(), highlightSpecialChars(), rectangularSelection(), highlightSelectionMatches(),
      placeholder(field.placeholder), EditorState.tabSize.of(4), indentUnit.of('    '),
      python(), syntaxHighlighting(pythonColors), bracketMatching(), closeBrackets(),
      autocompletion({ maxRenderedOptions: 30,
        activateOnTypingDelay: 130, interactionDelay: 0, defaultKeymap: false }),
      Prec.highest(keymap.of([
        { key: 'Mod-Enter', run: () => { run(); return true; } },
        { key: 'Enter', run: insertNewlineAndIndent },
        { key: 'Tab', run: acceptCompletion },
        indentWithTab,
        ...completionKeymap.filter(binding => binding.key !== 'Enter')
      ])),
      keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...searchKeymap]),
      EditorView.updateListener.of(update => {
        if (update.docChanged || update.selectionSet) location(update.view);
        if (!update.docChanged) return;
        field.value = update.state.doc.toString();
        field.dispatchEvent(new Event('input', {bubbles: true}));
      })
    ]
  });
  field.after(view.dom);
  const focused = document.activeElement === field;
  if (focused) view.dispatch({ selection: { anchor: field.selectionStart, head: field.selectionEnd } });
  field.hidden = true;
  if (focused) view.focus();
  location(view);
  return view;
}
