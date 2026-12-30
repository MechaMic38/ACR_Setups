import { BiMicrochip, BiWater } from 'react-icons/bi';
import { BsCloudSunFill, BsSnow2, BsSpeedometer2 } from 'react-icons/bs';
import { FiCloudSnow, FiShield, FiSliders, FiUser } from 'react-icons/fi';
import {
    GiConcreteBag,
    GiDustCloud,
    GiIceCube,
    GiSpring,
    GiSuspensionBridge,
} from 'react-icons/gi';
import { MdOutlineTireRepair } from 'react-icons/md';
import { PiBarbell } from 'react-icons/pi';
import { TbManualGearbox } from 'react-icons/tb';
import { JSX } from 'react/jsx-runtime';

/**
 * Mapping of surface types to their display properties.
 */
export const SURFACE_TYPES_MAP: Record<
    string,
    { text: string; icon: JSX.Element }
> = {
    Gravel: {
        text: 'Gravel',
        icon: <GiDustCloud className="text-yellow-500" />,
    },
    Tarmac: {
        text: 'Tarmac',
        icon: <GiConcreteBag className="text-gray-500" />,
    },
    Snow: {
        text: 'Snow',
        icon: <FiCloudSnow className="text-blue-400" />,
    },
};

/**
 * Mapping of surface conditions to their display properties.
 */
export const SURFACE_CONDITIONS_MAP: Record<
    string,
    { text: string; icon: JSX.Element }
> = {
    Dry: {
        text: 'Dry',
        icon: <BsCloudSunFill className="text-amber-500" />,
    },
    Wet: {
        text: 'Wet',
        icon: <BiWater className="text-blue-500" />,
    },
    Snow: {
        text: 'Snow',
        icon: <BsSnow2 className="text-blue-400" />,
    },
    Ice: {
        text: 'Ice',
        icon: <GiIceCube className="text-blue-300" />,
    },
};

/**
 * Mapping of tyre types to their display properties.
 */
export const TYRES_MAP: Record<string, { icon: JSX.Element }> = {
    TarmacSoft: {
        icon: <span style={{ color: '#E81E1E' }}>S</span>,
    },
    TarmacMedium: {
        icon: <span style={{ color: '#FBCE2C' }}>M</span>,
    },
    TarmacHard: {
        icon: <span style={{ color: '#B3B3B3' }}>H</span>,
    },
    TarmacWet: {
        icon: <span style={{ color: '#628FFF' }}>R</span>,
    },
    TarmacWinter: {
        icon: <span style={{ color: '#00E5FF' }}>W</span>,
    },
    TarmacSnow: {
        icon: <span style={{ color: '#00E5FF' }}>WS</span>,
    },
    GravelSoft: {
        icon: <span style={{ color: '#E81E1E' }}>S</span>,
    },
    GravelMedium: {
        icon: <span style={{ color: '#FBCE2C' }}>M</span>,
    },
    GravelHard: {
        icon: <span style={{ color: '#B3B3B3' }}>H</span>,
    },
    FullSnow: {
        icon: <span style={{ color: '#00E5FF' }}>WS</span>,
    },
};

export const USER_ROLES_MAP: Record<
    string,
    { text: string; icon: JSX.Element }
> = {
    admin: {
        text: 'Administrator',
        icon: <FiShield className="text-tertiary" />,
    },
    user: {
        text: 'User',
        icon: <FiUser className="text-secondary" />,
    },
};

export const SETUP_DEFINITION_GROUPS: Record<
    string,
    { text: string; icon: JSX.Element }
> = {
    Differentials: {
        text: 'Differentials',
        icon: <FiSliders />,
    },
    Gearbox: {
        text: 'Gearbox',
        icon: <TbManualGearbox />,
    },
    Suspensions: {
        text: 'Suspensions',
        icon: <GiSpring />,
    },
    Brakes: {
        text: 'Brakes',
        icon: <BsSpeedometer2 />,
    },
    Other: {
        text: 'Electronics & Aerodynamics',
        icon: <BiMicrochip />,
    },
    Wheels: {
        text: 'Wheels',
        icon: <MdOutlineTireRepair />,
    },
    Axles: {
        text: 'Axles',
        icon: <PiBarbell />,
    },
    Dampers: {
        text: 'Dampers',
        icon: <GiSuspensionBridge />,
    },
};

export const SETUP_DEFINITION_GROUP_ORDER = [
    'Gearbox',
    'Suspensions',
    'Dampers',
    'Axles',
    'Differentials',
    'Wheels',
    'Brakes',
    'Other',
];

export const SETUP_TITLE_MAX_LENGTH = 50;
export const SETUP_DESCRIPTION_MAX_LENGTH = 1000;
