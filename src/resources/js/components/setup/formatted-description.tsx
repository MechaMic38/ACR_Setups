import type { ReactNode } from 'react';

interface FormattedDescriptionProps {
    text: string;
    className?: string;
}

/** Renders the lightweight <StyleBold>...</> markup used in game descriptions. */
export default function FormattedDescription({
    text,
    className = '',
}: FormattedDescriptionProps) {
    const nodes: ReactNode[] = [];
    const pattern = /<StyleBold>(.*?)<\/>/gs;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let index = 0;

    while ((match = pattern.exec(text)) !== null) {
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }

        nodes.push(<strong key={`bold-${index}`}>{match[1]}</strong>);
        lastIndex = pattern.lastIndex;
        index += 1;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return (
        <p className={`text-sm leading-6 whitespace-pre-line ${className}`}>
            {nodes}
        </p>
    );
}
