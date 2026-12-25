import { SURFACE_CONDITIONS_MAP } from '@/constants';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type SurfaceConditionListboxProps = Omit<
    BaseListboxProps<string>,
    'getOptionKey' | 'renderOption'
>;

export default function SurfaceConditionListbox(
    props: SurfaceConditionListboxProps,
) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option}
            renderOption={(option) => {
                const surfaceCondition = SURFACE_CONDITIONS_MAP[option];

                return (
                    <>
                        {surfaceCondition?.icon}
                        <span className="block truncate">
                            {surfaceCondition?.text ?? option}
                        </span>
                    </>
                );
            }}
        />
    );
}
