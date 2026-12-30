import { User } from './catalog';

// ===========================================================================
// These are the types for authentication data.
// ===========================================================================

export interface SetupQuota {
    used: number;
    limit: number;
    remaining: number;
    canCreate: boolean;
}

export interface AuthUser extends User {
    setupQuota?: SetupQuota;
    avatar?: string;
    email_verified_at?: string | null;
    two_factor_enabled?: boolean;
    created_at?: string;
    updated_at?: string;
    [key: string]: unknown;
}

export type Auth = {
    user: AuthUser;
};
