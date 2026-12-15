import type { SettingValue, TirePosition } from "@/types";

export type SetupRevisionStatus =
    | "compatible"
    | "incompatible"
    | "new"
    | "removed"
    | "missing";

export interface SetupRevisionFieldAnalysis {
    value: SettingValue | null;
    status: SetupRevisionStatus;
    errors: string[];
}

export interface SetupRevisionAnalysis {
    tires: Partial<Record<TirePosition, SetupRevisionFieldAnalysis>>;
    settings: Record<string, SetupRevisionFieldAnalysis>;
    compatible?: boolean;
    reasons?: string[];
}
