import { FcGoogle } from 'react-icons/fc';

import * as authGoogleRoutes from '@/routes/auth/google';

export default function GoogleAuthButton() {
    return (
        <a
            href={authGoogleRoutes.redirect.url()}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-onSurface/20 bg-transparent px-4 py-3 text-sm font-medium text-onSurface transition-colors duration-200 hover:bg-onSurface/5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
            <FcGoogle className="h-5 w-5" />
            <span>Continue with Google</span>
        </a>
    );
}
