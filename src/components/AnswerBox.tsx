import { useLayoutEffect, useRef } from 'react';

interface Props {
  id: string;
  value: string;
  onChange?: (v: string) => void;
  readOnly?: boolean;
  label: string;
}

/** Auto-growing textarea, 17px text so iPad Safari/Chrome won't zoom on focus. */
export function AnswerBox({ id, value, onChange, readOnly, label }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight + 2, 140)}px`;
  }, [value]);
  return (
    <div className="answer">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        ref={ref}
        id={id}
        className="answer-input"
        value={value}
        readOnly={readOnly}
        aria-readonly={readOnly}
        placeholder={readOnly ? 'ไม่ได้ตอบ' : 'พิมพ์คำตอบที่นี่…'}
        onChange={(e) => onChange?.(e.target.value)}
        autoCapitalize="sentences"
        autoCorrect="on"
        spellCheck={false}
      />
      <div className="answer-meta" aria-hidden="true">
        {readOnly ? 'ล็อกแล้ว' : 'บันทึกอัตโนมัติ'} · {value.trim() ? value.trim().split(/\s+/).length : 0} คำ
      </div>
    </div>
  );
}
