// components/Modals/SuccessModal.tsx
import React from 'react';

import { Link } from '@inertiajs/react';
import { FiCheck, FiExternalLink } from 'react-icons/fi';

interface SuccessModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    redirectUrl?: string;
    redirectMessage?: string;
    onRedirect?: () => void;
    duration?: number;
}

const SuccessModal: React.FC<SuccessModalProps> = ({
    isOpen,
    title,
    message,
    redirectUrl,
    redirectMessage = 'View Setup',
    onRedirect,
    duration = 3000,
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
                {/* Backdrop */}
                <div className="bg-opacity-50 fixed inset-0 bg-black transition-opacity" />

                {/* Modal */}
                <div className="relative transform overflow-hidden rounded-xl border border-surfaceContainerHigh bg-surfaceContainer shadow-xl transition-all sm:w-full sm:max-w-lg">
                    <div className="px-6 py-8 text-center">
                        {/* Success Icon */}
                        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
                            <FiCheck className="h-8 w-8 text-green-500" />
                        </div>

                        {/* Title */}
                        <h3 className="mb-2 text-2xl font-bold text-onSurface">
                            {title}
                        </h3>

                        {/* Message */}
                        <p className="mb-6 text-onSurface/70">{message}</p>

                        {/* Progress Bar */}
                        <div className="mb-6 h-2 w-full rounded-full bg-surfaceContainerHigh">
                            <div
                                className="h-2 rounded-full bg-green-500 transition-all duration-3000 ease-linear"
                                style={{
                                    animation: `progressBar ${duration}ms linear forwards`,
                                }}
                            />
                        </div>

                        {/* Redirect Button */}
                        {redirectUrl && (
                            <Link
                                href={redirectUrl}
                                onClick={onRedirect}
                                className="hover:bg-primary-600 inline-flex items-center rounded-xl bg-primary px-6 py-3 font-medium text-surfaceContainer transition-colors duration-200"
                            >
                                <FiExternalLink className="mr-2" />
                                {redirectMessage}
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            {/* Animation styles */}
            <style>{`
                @keyframes progressBar {
                    0% { width: 100%; }
                    100% { width: 0%; }
                }
            `}</style>
        </div>
    );
};

export default SuccessModal;
