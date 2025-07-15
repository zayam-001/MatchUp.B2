
import { MatchUpLogo } from "@/components/matchup-logo";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
            <div className="w-full max-w-md">
                <div className="mb-8 flex justify-center">
                    <MatchUpLogo />
                </div>
                {children}
            </div>
        </main>
    );
}
