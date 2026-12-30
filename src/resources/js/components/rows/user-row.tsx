import { FiEdit, FiEye, FiTrash2 } from 'react-icons/fi';

import { User } from '@/types/catalog';

import { USER_ROLES_MAP } from '@/constants';

import Button from '../ui/button';

interface UserRowProps {
    user: User;
    onShowUser: (user: UserRowProps['user']) => void;
    onEditUser: (user: UserRowProps['user']) => void;
    onDeleteUser: (user: UserRowProps['user']) => void;
}

export default function UserRow({
    user,
    onShowUser,
    onEditUser,
    onDeleteUser,
}: UserRowProps) {
    const getRoleColor = (role: string) => {
        switch (role) {
            case 'admin':
                return 'bg-tertiaryContainer text-onTertiaryContainer';
            default:
                return 'bg-surfaceContainer text-onSurfaceContainer';
        }
    };

    return (
        <div className="rounded-xl border border-surfaceContainerHigh bg-surface p-4 transition-all duration-200 hover:border-primary/30">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <img
                        className="h-12 w-12 rounded-full object-cover"
                        src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                            user.username,
                        )}&background=CFBDFE&color=211F24`}
                        alt={user.username}
                    />
                    <div>
                        <h3 className="text-lg font-semibold text-onSurface">
                            {user.username}
                        </h3>
                        <p className="mt-1 text-sm text-onSurface/70">
                            {user.email}
                        </p>
                        <div className="mt-2 flex items-center">
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${getRoleColor(
                                    user.role,
                                )}`}
                            >
                                {
                                    USER_ROLES_MAP[
                                        user.role as keyof typeof USER_ROLES_MAP
                                    ].text
                                }
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex space-x-2">
                    <Button
                        onClick={() => onShowUser(user)}
                        className="bg-surfaceContainer p-2"
                        title="View details"
                        variant="secondary"
                        appearance="surfaceUnlit"
                        size="lg"
                    >
                        <FiEye />
                    </Button>
                    <Button
                        onClick={() => onEditUser(user)}
                        className="bg-surfaceContainer p-2"
                        title="Edit user"
                        variant="secondary"
                        appearance="surfaceUnlit"
                        size="lg"
                    >
                        <FiEdit />
                    </Button>
                    <Button
                        onClick={() => onDeleteUser(user)}
                        className="bg-surfaceContainer p-2 text-error hover:bg-error/20"
                        title="Delete user"
                        variant="secondary"
                        appearance="surfaceUnlit"
                        size="lg"
                    >
                        <FiTrash2 />
                    </Button>
                </div>
            </div>
        </div>
    );
}
