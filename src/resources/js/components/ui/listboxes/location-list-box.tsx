import type { Location } from '@/types/catalog';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type LocationListboxProps = Omit<
    BaseListboxProps<Location>,
    'getOptionKey' | 'renderOption'
>;

export default function LocationListbox(props: LocationListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option.id}
            renderOption={(option) => (
                <>
                    <img
                        src={option.imgBannerPath}
                        alt={option.name}
                        className="h-5 w-5 shrink-0 object-contain"
                    />
                    <span className="block truncate">{option.name}</span>
                </>
            )}
        />
    );
}
