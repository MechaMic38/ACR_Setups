import type { PropsWithChildren } from "react";
import UserLayout from "@/layouts/user-layout";

/** Reuses the application navbar while removing the regular page max-width. */
export default function SetupEditorLayout({
    children,
}: PropsWithChildren) {
    return (
        <UserLayout contentClassName="w-full max-w-none p-0">
            {children}
        </UserLayout>
    );
}
