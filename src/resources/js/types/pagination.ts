// ==========================================================================
// This is the type for the paginated data returned by the API. It includes
// the data, links, and meta information for pagination.
// ==========================================================================

export interface PaginationLinks {
    first?: string;
    last?: string;
    prev?: string;
    next?: string;
}

export interface MetaLinks {
    url?: string;
    label: string;
    active: boolean;
}

export interface PaginationMeta {
    current_page: number;
    from: number;
    last_page: number;
    links: MetaLinks[];
    path: string;
    per_page: number;
    to: number;
    total: number;
}

export type PaginatedData<T = any> = {
    data: T[];
    links: PaginationLinks;
    meta: PaginationMeta;
};
