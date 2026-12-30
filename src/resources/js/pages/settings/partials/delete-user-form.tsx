import { useState } from 'react';

import ProfileDeleteModal from '@/components/modals/profile-delete-modal';
import Button from '@/components/ui/button';

export interface DeleteUserForm {
    className?: string;
}

export default function DeleteUserForm({ className = '' }: DeleteUserForm) {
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

            <Button
                onClick={confirmUserDeletion}
                type="submit"
                variant="danger"
                appearance="solid"
                size="lg"
            >
                Delete Account
            </Button>

            <ProfileDeleteModal
                isOpen={confirmingUserDeletion}
                onClose={closeModal}
            />
        </div>
    );
}
