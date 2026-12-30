import { USER_ROLES_MAP } from '@/constants';

import BaseListbox, {
    type BaseListboxProps,
} from '@/components/ui/listboxes/base-listbox';

type UserRoleListboxProps = Omit<
    BaseListboxProps<string>,
    'getOptionKey' | 'renderOption'
>;

export default function UserRoleListbox(props: UserRoleListboxProps) {
    return (
        <BaseListbox
            {...props}
            getOptionKey={(option) => option}
            renderOption={(option) => {
                const userRole = USER_ROLES_MAP[option];

                return (
                    <>
                        {userRole?.icon}
                        <span className="block truncate">
                            {userRole?.text ?? option}
                        </span>
                    </>
                );
            }}
        />
    );
}
