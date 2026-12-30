import { User } from './catalog';

// ==========================================================================
// This is the type for the page props that are passed to the page components
// in the Laravel application. It includes the auth user and flash messages.
// ==========================================================================

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};
