import type { FormEventHandler } from 'react';

import { useForm } from '@inertiajs/react';
import { FiAlertCircle, FiCheckCircle, FiMail } from 'react-icons/fi';

import * as webSettingsAccountDeletionRoutes from '@/routes/settings/account/deletion';

import InputError from '@/components/form/input-error';
import Button from '@/components/ui/button';

interface RequestAccountDeletionFormProps {
    email: string;
    hasPendingRequest: boolean;
    status?: string;
}

export default function RequestAccountDeletionForm({
    email,
    hasPendingRequest,
    status,
}: RequestAccountDeletionFormProps) {
    const { post, processing, errors } = useForm({});

    const requestDeletion: FormEventHandler = (event) => {
        event.preventDefault();

        post(webSettingsAccountDeletionRoutes.request.url(), {
            preserveScroll: true,
        });
    };

    return (
        <div className="space-y-5">
            <p className="text-sm leading-relaxed text-onSurface/70">
                This account does not have a local password. To make sure the
                request comes from someone who controls your verified email
                address, we will send you a one-time confirmation link.
            </p>

            <div className="flex items-start gap-3 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer/60 p-4">
                <FiMail className="mt-0.5 shrink-0 text-lg text-onSurface/60" />
                <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wide text-onSurface/50 uppercase">
                        Confirmation email
                    </p>
                    <p className="mt-1 text-sm font-semibold break-all text-onSurface">
                        {email}
                    </p>
                </div>
            </div>

            {hasPendingRequest && status !== 'account-deletion-link-sent' && (
                <div className="flex items-start gap-3 rounded-xl border border-surfaceContainerHigh bg-surfaceContainer/60 p-4 text-sm text-onSurface/75">
                    <FiAlertCircle className="mt-0.5 shrink-0" />
                    <p>
                        A confirmation link has already been requested. You can
                        send a new one below; doing so invalidates the previous
                        link.
                    </p>
                </div>
            )}

            {status === 'account-deletion-link-sent' && (
                <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-success/20 bg-success/5 p-4 text-sm text-onSurface/80"
                >
                    <FiCheckCircle className="mt-0.5 shrink-0 text-success" />
                    <p>
                        We sent an account-deletion confirmation link to the
                        email address above. The link expires in 30 minutes.
                        Your account has not been deleted.
                    </p>
                </div>
            )}

            <InputError
                message={errors.email || errors.account}
                className="-mt-2"
            />

            <form onSubmit={requestDeletion}>
                <Button
                    type="submit"
                    variant="danger"
                    appearance="solid"
                    size="lg"
                    disabled={processing}
                >
                    {processing
                        ? 'Sending confirmation link...'
                        : hasPendingRequest
                          ? 'Send a New Confirmation Link'
                          : 'Email Me a Deletion Link'}
                </Button>
            </form>
        </div>
    );
}
