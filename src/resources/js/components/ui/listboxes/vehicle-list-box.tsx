import type { Vehicle } from '@/types/catalog';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type VehicleListboxProps = Omit<
    BaseListboxProps<Vehicle>,
    'getOptionKey' | 'renderOption'
>;

export default function VehicleListbox(props: VehicleListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option.id}
            renderOption={(option) => (
                <>
                    <img
                        src={option.manufacturer.imgPath}
                        alt={option.manufacturer.name}
                        className="h-5 w-5 shrink-0 object-contain"
                    />
                    <span className="block truncate">
                        {option.manufacturer.name} {option.name}
                    </span>
                </>
            )}
        />
    );
}
