import React from 'react';

import { FiAlertCircle } from 'react-icons/fi';

interface InputErrorProps {
    message?: string | null;
    className?: string;
}

export default function InputError({ message, className }: InputErrorProps) {
    return message ? (
        <p className={`mt-1 flex items-center text-sm text-error ${className}`}>
            <FiAlertCircle className="mr-1 h-4 w-4" />
            {message}
        </p>
    ) : null;
}
