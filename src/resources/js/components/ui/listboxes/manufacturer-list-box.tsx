import type { Manufacturer } from '@/types/catalog';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type ManufacturerListboxProps = Omit<
    BaseListboxProps<Manufacturer>,
    'getOptionKey' | 'renderOption'
>;

export default function ManufacturerListbox(props: ManufacturerListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option.id}
            renderOption={(option) => (
                <>
                    <img
                        src={option.imgPath}
                        alt={option.name}
                        className="h-5 w-5 object-contain"
                    />
                    <span className="block truncate">{option.name}</span>
                </>
            )}
        />
    );
}
