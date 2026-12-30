import React from 'react';

interface TextAreaProps {
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    name?: string;
    placeholder?: string;
    required?: boolean;
    rows?: number;
    maxLength?: number;
    error?: string | null;
    className?: string;
    textareaClassName?: string;
}

export default function TextArea({
    value,
    onChange,
    name,
    placeholder = '',
    required,
    rows = 5,
    maxLength,
    error,
    className,
    textareaClassName,
}: TextAreaProps) {
    return (
        <div className={`relative flex-1 ${className ?? ''}`}>
            <textarea
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                rows={rows}
                maxLength={maxLength}
                required={required}
                aria-invalid={Boolean(error)}
                className={`w-full resize-y rounded-xl border bg-surface px-4 py-3 text-sm leading-relaxed text-onSurface transition-colors outline-none placeholder:text-onSurface/35 focus:border-primary focus:ring-2 focus:ring-primary/20 ${
                    error ? 'border-error' : 'border-surfaceContainerHigh'
                } ${textareaClassName ?? ''}`}
            />
        </div>
    );
}
