import type { CSSProperties } from 'react';

/**
 * Desktop-only placement rules for the subgroup cards in each primary setup
 * definition group. These keys intentionally match DefinitionGroup.key values,
 * not their localized/display names.
 */
export interface SubgroupLayout {
    columns: number;
    areas: string[];
    positions: Record<string, string>;
}

export const SETUP_GROUP_LAYOUTS: Record<string, SubgroupLayout> = {
    Differentials: {
        columns: 3,
        areas: ['front centre rear'],
        positions: {
            Front: 'front',
            Centre: 'centre',
            Rear: 'rear',
        },
    },
    Gearbox: {
        columns: 3,
        areas: ['gearbox-main . .', 'gearbox-gears . .'],
        positions: {
            GearboxMain: 'gearbox-main',
            GearboxGears: 'gearbox-gears',
        },
    },
    Suspensions: {
        columns: 3,
        areas: ['front-left . front-right', 'rear-left . rear-right'],
        positions: {
            FrontLeft: 'front-left',
            FrontRight: 'front-right',
            RearLeft: 'rear-left',
            RearRight: 'rear-right',
        },
    },
    Brakes: {
        columns: 3,
        areas: ['front-left brakes-main front-right', 'rear-left . rear-right'],
        positions: {
            FrontLeft: 'front-left',
            FrontRight: 'front-right',
            RearLeft: 'rear-left',
            RearRight: 'rear-right',
            BrakesMain: 'brakes-main',
        },
    },
    Other: {
        columns: 3,
        areas: ['lights . electronics'],
        positions: {
            Lights: 'lights',
            // The JSON key is "Electronic"; "Electronics" is its display name.
            Electronic: 'electronics',
        },
    },
    Wheels: {
        columns: 3,
        areas: ['front-left steering front-right', 'rear-left . rear-right'],
        positions: {
            FrontLeft: 'front-left',
            FrontRight: 'front-right',
            RearLeft: 'rear-left',
            RearRight: 'rear-right',
            Steering: 'steering',
        },
    },
    Axles: {
        columns: 3,
        areas: ['front . .', 'rear . .'],
        positions: {
            Front: 'front',
            Rear: 'rear',
        },
    },
    Dampers: {
        columns: 3,
        areas: ['front-left . front-right', 'rear-left . rear-right'],
        positions: {
            FrontLeft: 'front-left',
            FrontRight: 'front-right',
            RearLeft: 'rear-left',
            RearRight: 'rear-right',
        },
    },
};

export function getSubgroupGridStyle(groupKey: string): CSSProperties {
    const layout = SETUP_GROUP_LAYOUTS[groupKey];

    if (!layout) {
        return {
            '--subgroup-grid-columns': 'repeat(2, minmax(0, 1fr))',
            '--subgroup-grid-areas': 'none',
            '--subgroup-grid-mobile-areas': 'none',
        } as CSSProperties;
    }

    return {
        '--subgroup-grid-columns': `repeat(${layout.columns}, minmax(0, 1fr))`,
        '--subgroup-grid-areas': layout.areas
            .map((row) => `"${row}"`)
            .join(' '),

        // Stack each named area into its own row on smaller screens.
        '--subgroup-grid-mobile-areas': Object.values(layout.positions)
            .map((area) => `"${area}"`)
            .join(' '),
    } as CSSProperties;
}

export function getSubgroupPlacement(
    groupKey: string,
    subgroupKey: string,
): CSSProperties | undefined {
    const area = SETUP_GROUP_LAYOUTS[groupKey]?.positions[subgroupKey];
    return area ? { gridArea: area } : undefined;
}
