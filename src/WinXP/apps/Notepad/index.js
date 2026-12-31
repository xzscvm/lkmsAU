import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';

import { WindowDropDowns } from 'components';
import dropDownData from './dropDownData';

const DEFAULT_NOTE = [
  '- burn cd for training',
  '- remind sergio to fix his myspace top 8',
  '- if anyone checks the cache: geocities link is dead anyway',
  '',
  'still cant spell half the stuff here without second guessing it',
  'ask mom if the adapter works on the spanish plugs or if im borrowing one again',
  'clear history before morning',
  '',
  'hr -> es (idk):',
  '- spavam = duermo',
  '- umoran = cansado',
  '- kuci / doma = a casa?? en casa ??',
  '- sutra = man ana maÑÑñana MAÑANA ÑÑÑÑÑÑÑ',
  '- nemoj = no / ni se te ocurra',
  '',
  'also why does my spacebar st ick when i type fa Ast ugh',
].join('\n');

// Guion de tecleo realista: { type: 'text', value } | { type: 'pause', ms } | { type: 'backspace', count }
function buildHumanScript(text) {
  const script = [];
  const lines = text.split('\n');

  lines.forEach((line, lineIdx) => {
    if (line.includes('- remind sergio to ')) {
      const prefix = '- remind ';
      const rest = line.slice(prefix.length); // "sergio to fix his myspace top 8"
      const typo = 'sergi to';
      const afterTypo = rest.slice('sergio to'.length); // " fix his myspace top 8"

      script.push({ type: 'text', value: prefix });
      script.push({ type: 'text', value: typo });
      script.push({ type: 'pause', ms: 280 });
      script.push({ type: 'backspace', count: typo.length });
      script.push({ type: 'pause', ms: 140 });
      script.push({ type: 'text', value: `sergio to${afterTypo}` });
    } else if (line.includes('maÑÑñana')) {
      const prefix = '- sutra = man ana ';
      script.push({ type: 'text', value: prefix });
      script.push({ type: 'pause', ms: 320 });
      script.push({ type: 'text', value: 'maÑÑñ' });
      script.push({ type: 'pause', ms: 260 });
      script.push({ type: 'backspace', count: 3 });
      script.push({ type: 'pause', ms: 180 });
      script.push({ type: 'text', value: line.slice(prefix.length) });
    } else if (line.includes('nemoj')) {
      const idx = line.indexOf('nemoj') + 'nemoj'.length;
      script.push({ type: 'text', value: line.slice(0, idx) });
      script.push({ type: 'text', value: ' = nooo' });
      script.push({ type: 'pause', ms: 260 });
      script.push({ type: 'backspace', count: 6 });
      script.push({ type: 'text', value: line.slice(idx) });
    } else if (line.includes('fa Ast')) {
      const idx = line.indexOf('fa Ast');
      script.push({ type: 'text', value: line.slice(0, idx + 4) });
      script.push({ type: 'pause', ms: 220 });
      script.push({ type: 'backspace', count: 2 });
      script.push({ type: 'text', value: line.slice(idx + 2) });
    } else {
      script.push({ type: 'text', value: line });
    }

    if (lineIdx < lines.length - 1) {
      script.push({ type: 'text', value: '\n' });
      script.push({ type: 'pause', ms: line === '' ? 140 : 280 });
    }
  });

  return script;
}

const SCRIPT = buildHumanScript(DEFAULT_NOTE);

export default function Notepad({ onClose }) {
  const [docText, setDocText] = useState('');
  const [wordWrap, setWordWrap] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const textareaRef = useRef(null);
  const timerRef = useRef(null);
  const cancelledRef = useRef(false);

  const stopAnimation = useCallback(() => {
    cancelledRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setIsAnimating(false);
  }, []);

  const runTypingAnimation = useCallback(() => {
    stopAnimation();
    cancelledRef.current = false;
    setIsAnimating(true);
    setDocText('');

    const actions = [];
    SCRIPT.forEach(step => {
      if (step.type === 'pause') {
        actions.push({ kind: 'pause', ms: step.ms });
      } else if (step.type === 'backspace') {
        for (let i = 0; i < step.count; i += 1) {
          actions.push({ kind: 'backspace' });
        }
      } else if (step.type === 'text') {
        for (let i = 0; i < step.value.length; i += 1) {
          actions.push({ kind: 'char', char: step.value[i] });
        }
      }
    });

    let current = '';
    let i = 0;

    const tick = () => {
      if (cancelledRef.current) return;
      if (i >= actions.length) {
        setIsAnimating(false);
        return;
      }

      const action = actions[i];
      i += 1;

      if (action.kind === 'pause') {
        timerRef.current = setTimeout(tick, action.ms);
        return;
      }

      if (action.kind === 'backspace') {
        current = current.slice(0, -1);
      } else {
        current += action.char;
      }

      setDocText(current);

      requestAnimationFrame(() => {
        const el = textareaRef.current;
        if (!el) return;
        const pos = current.length;
        el.selectionStart = pos;
        el.selectionEnd = pos;
        el.scrollTop = el.scrollHeight;
      });

      let nextDelay = 26 + Math.random() * 58;
      if (action.kind === 'backspace') {
        nextDelay = 75 + Math.random() * 45;
      } else if (action.char === '\n') {
        nextDelay = 190 + Math.random() * 140;
      } else if (action.char === ' ') {
        nextDelay = 45 + Math.random() * 65;
      } else if (Math.random() < 0.04) {
        nextDelay = 170;
      }

      timerRef.current = setTimeout(tick, nextDelay);
    };

    timerRef.current = setTimeout(tick, 220);
  }, [stopAnimation]);

  useEffect(() => {
    runTypingAnimation();
    return () => stopAnimation();
  }, [runTypingAnimation, stopAnimation]);

  function onClickOptionItem(item) {
    const label = typeof item === 'string' ? item : item && item.text;
    switch (label) {
      case 'Exit':
        stopAnimation();
        onClose();
        break;
      case 'Word Wrap':
        setWordWrap(prev => !prev);
        break;
      case 'Time/Date': {
        stopAnimation();
        const date = new Date();
        setDocText(
          prev => `${prev}${date.toLocaleTimeString()} ${date.toLocaleDateString()}`,
        );
        break;
      }
      default:
    }
  }

  function onTextAreaKeyDown(e) {
    if (isAnimating) {
      stopAnimation();
    }
    if (e.which === 9) {
      e.preventDefault();
      e.persist();
      const el = e.target;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextText = `${docText.substring(0, start)}\t${docText.substring(end)}`;
      setDocText(nextText);

      requestAnimationFrame(() => {
        if (!textareaRef.current) return;
        textareaRef.current.selectionStart = start + 1;
        textareaRef.current.selectionEnd = start + 1;
      });
    }
  }

  return (
    <Div>
      <section className="np__toolbar">
        <WindowDropDowns items={dropDownData} onClickItem={onClickOptionItem} />
        <button
          type="button"
          className="np__replay-btn"
          onClick={runTypingAnimation}
        >
          {isAnimating ? 'Stop' : 'Replay'}
        </button>
      </section>
      <StyledTextarea
        ref={textareaRef}
        wordWrap={wordWrap}
        value={docText}
        onMouseDown={() => {
          if (isAnimating) stopAnimation();
        }}
        onChange={e => {
          if (isAnimating) stopAnimation();
          setDocText(e.target.value);
        }}
        onKeyDown={onTextAreaKeyDown}
        spellCheck={false}
      />
    </Div>
  );
}

const Div = styled.div`
  height: 100%;
  background: linear-gradient(to right, #edede5 0%, #ede8cd 100%);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  .np__toolbar {
    position: relative;
    height: 21px;
    flex-shrink: 0;
    border-bottom: 1px solid white;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-right: 4px;
  }
  .np__replay-btn {
    font-size: 10px;
    height: 17px;
    padding: 0 6px;
    cursor: pointer;
    background: #ece9d8;
    border: 1px solid #7f9db9;
    color: #000;
    flex-shrink: 0;
  }
`;

const StyledTextarea = styled.textarea`
  flex: auto;
  outline: none;
  font-family: 'Lucida Console', monospace;
  font-size: 13px;
  line-height: 14px;
  resize: none;
  padding: 2px;
  ${props => (props.wordWrap ? '' : 'white-space: nowrap; overflow-x: scroll;')}
  overflow-y: scroll;
  border: 1px solid #96abff;

  @media (max-width: 768px) {
    white-space: pre-wrap;
    word-break: break-word;
    overflow-x: hidden;
    line-height: 18px;
    padding: 6px;
  }
`;

