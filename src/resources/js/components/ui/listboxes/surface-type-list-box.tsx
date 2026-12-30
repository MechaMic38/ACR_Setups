import { SURFACE_TYPES_MAP } from '@/constants';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type SurfaceTypeListboxProps = Omit<
    BaseListboxProps<string>,
    'getOptionKey' | 'renderOption'
>;

export default function SurfaceTypeListbox(props: SurfaceTypeListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option}
            renderOption={(option) => {
                const surfaceType = SURFACE_TYPES_MAP[option];

                return (
                    <>
                        {surfaceType?.icon}
                        <span className="block truncate">
                            {surfaceType?.text ?? option}
                        </span>
                    </>
                );
            }}
        />
    );
}
