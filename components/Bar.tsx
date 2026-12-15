"use client";

import { useRef } from "react";

/** The input bar: Enter sends, Shift+Enter adds a line. */
export function Bar({
  value,
  onChange,
  onSend,
  disabled,
  placeholder,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  return (
    <form
      className="bar"
      onSubmit={(e) => {
        e.preventDefault();
        if (!disabled && value.trim()) onSend();
      }}
    >
      <div className="composer">
        <textarea
          ref={ref}
          rows={1}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = e.target.scrollHeight + 2 + "px";
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <button aria-label="Send" disabled={disabled || !value.trim()}>↑</button>
      </div>
      {children}
    </form>
  );
}
