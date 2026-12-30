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

export interface SetupPermissions {
    update: boolean;
    delete: boolean;
}

export interface SetupBase {
    id: string;
    title: string;
    description: string | null;
    surfaceCondition: string;
    createdAt: string;

    vehicle: Vehicle;
    location: Location;
    user: User;

    blueprint_id: string;

    needsRevision?: boolean;
    permissions: {
        update: boolean;
        delete: boolean;
    };
}

/**
 * Setup representation returned by the index endpoint.
 */
export type SetupSummary = SetupBase;

/**
 * Full setup representation returned by the show endpoint.
 */
export interface SetupDetail extends SetupBase {
    configuration: SetupConfiguration;
    game_version: GameVersion;
}
