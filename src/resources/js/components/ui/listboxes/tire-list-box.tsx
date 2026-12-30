import type { Tire } from '@/types/catalog';

import { TYRES_MAP } from '@/constants';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type TireListboxProps = Omit<
    BaseListboxProps<Tire>,
    'getOptionKey' | 'renderOption'
>;

export default function TireListbox(props: TireListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option.id}
            renderOption={(option) => (
                <>
                    {TYRES_MAP[option.id]?.icon}
                    <span className="block truncate">{option.name}</span>
                </>
            )}
            buttonClassName="[&:not(:disabled):hover]:border-primary/40"
        />
    );
}
