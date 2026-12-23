import { FormEventHandler, useRef, useState } from 'react';

import { useForm } from '@inertiajs/react';

import * as webSettingsProfileRoutes from '@/routes/settings/profile';

import DangerButton from '@/components/form/danger-button';
import ProfileDeleteModal from '@/components/modals/profile-delete-modal';

export default function DeleteUserForm({
    className = '',
}: {
    className?: string;
}) {
    const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);

    const confirmUserDeletion = () => {
        setConfirmingUserDeletion(true);
    };

    const closeModal = () => {
        setConfirmingUserDeletion(false);
    };

    return (
        <div className={className}>
            <p className="mb-6 text-onSurface/70">
                Once your account is deleted, all of its resources and data will
                be permanently deleted. Before deleting your account, please
                download any data or information that you wish to retain.
            </p>

            <DangerButton onClick={confirmUserDeletion} className="px-6 py-3">
                Delete Account
            </DangerButton>

            <ProfileDeleteModal
                isOpen={confirmingUserDeletion}
                onClose={closeModal}
            />
        </div>
    );
}
