import { FiFilter } from 'react-icons/fi';

import Button from '../button';

export interface FiltersButtonProps {
    onClick: () => void;
    active: boolean | string;
}

export default function FiltersButton({ onClick, active }: FiltersButtonProps) {
    return (
        <Button
            onClick={onClick}
            variant="secondary"
            appearance="surfaceUnlit"
            size="md"
            className="text-md"
        >
            <FiFilter className="text-onSurface/70" />
            Filters
            {active && (
                <span className="rounded-full bg-primary px-2 py-1 text-xs text-surfaceContainer">
                    Active
                </span>
            )}
        </Button>
    );
}
