import React from 'react';

import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

import { PaginatedData, PaginationLinks, PaginationMeta } from '@/types';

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
                        <button
                            onClick={() => onPageChange(links.prev!)}
                            className="rounded-lg border border-surfaceContainerHigh bg-surface p-2 transition-colors duration-200 hover:border-primary/30"
                        >
                            <FiChevronLeft className="h-5 w-5" />
                        </button>
                    )}

                    {meta.links?.slice(1, -1).map((link, index) => (
                        <button
                            key={index}
                            onClick={() => link.url && onPageChange(link.url)}
                            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                                link.active
                                    ? 'border-primary bg-primary text-surfaceContainer'
                                    : 'border-surfaceContainerHigh bg-surface text-onSurface hover:border-primary/30'
                            }`}
                            dangerouslySetInnerHTML={{
                                __html: link.label,
                            }}
                        />
                    ))}

                    {links.next && (
                        <button
                            onClick={() => onPageChange(links.next!)}
                            className="rounded-lg border border-surfaceContainerHigh bg-surface p-2 transition-colors duration-200 hover:border-primary/30"
                        >
                            <FiChevronRight className="h-5 w-5" />
                        </button>
                    )}
                </nav>
            </div>
        </div>
    );
}
