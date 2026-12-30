import React from 'react';

import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

import {
    PaginatedData,
    PaginationLinks,
    PaginationMeta,
} from '@/types/pagination';

import Button from './ui/button';

interface PaginationProps {
    meta: PaginationMeta;
    links: PaginationLinks;
    onPageChange: (url: string) => void;
}

export default function Pagination({
    meta,
    links,
    onPageChange,
}: PaginationProps) {
    return (
        <div className="mt-6 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer p-6">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="text-sm text-onSurface">
                    Showing <span className="font-medium">{meta.from}</span> to{' '}
                    <span className="font-medium">{meta.to}</span> of{' '}
                    <span className="font-medium">{meta.total}</span> results
                </div>
                <nav className="flex items-center space-x-2">
                    {links.prev && (
                        <Button
                            onClick={() => onPageChange(links.prev!)}
                            className="rounded-lg p-2"
                            variant="primary"
                            appearance="surfaceLit"
                            size="md"
                        >
                            <FiChevronLeft className="h-5 w-5" />
                        </Button>
                    )}

                    {meta.links?.slice(1, -1).map((link, index) => (
                        <Button
                            key={index}
                            onClick={() => link.url && onPageChange(link.url)}
                            className="rounded-lg px-3 py-2"
                            variant="primary"
                            appearance={link.active ? 'solid' : 'surfaceLit'}
                            size="md"
                            dangerouslySetInnerHTML={{
                                __html: link.label,
                            }}
                        />
                    ))}

                    {links.next && (
                        <Button
                            onClick={() => onPageChange(links.next!)}
                            className="rounded-lg p-2"
                            variant="primary"
                            appearance="surfaceLit"
                            size="md"
                        >
                            <FiChevronRight className="h-5 w-5" />
                        </Button>
                    )}
                </nav>
            </div>
        </div>
    );
}
