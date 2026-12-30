import { Location, User, Vehicle } from './catalog';
import { GameVersion } from './game-version';
import { TirePosition } from './setup-blueprint';

// =========================================================================
// This is the type for the setup and its configuration.
// The setup includes the vehicle, location, and conditions that specify for
// what scenario it is suitable for.
//
// The configuration defines the actual values for each parameter, as defined
// by the blueprint for the vehicle.
// ==========================================================================

export type SettingValue = number | boolean | string;

export interface SetupConfiguration {
    id: string;
    tires: Partial<Record<TirePosition, string>>;
    settings: Record<string, SettingValue>;
}

export interface Setup {
    id: string;
    title: string;
    description?: string;
    surfaceCondition: string;
    createdAt: string;
    vehicle: Vehicle;
    location: Location;
    user: User;
    configuration?: SetupConfiguration;
    game_version: GameVersion;
    blueprint_id: string;
    needsRevision: boolean;
    permissions: {
        update: boolean;
        delete: boolean;
    };
}
