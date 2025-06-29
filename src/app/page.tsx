import { MatchUpLogo } from "@/components/matchup-logo";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
            <MatchUpLogo />
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
