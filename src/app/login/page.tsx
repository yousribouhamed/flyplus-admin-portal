import { AuthShell } from "@/components/auth-shell";
import { LoginBoard } from "@/components/login-board";

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginBoard />
    </AuthShell>
  );
}
