import type { Category } from '@/types/catalog';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type CategoryListboxProps = Omit<
    BaseListboxProps<Category>,
    'getOptionKey' | 'renderOption'
>;

export default function CategoryListbox(props: CategoryListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option.id}
            renderOption={(option) => (
                <span className="block truncate">{option.name}</span>
            )}
        />
    );
}
