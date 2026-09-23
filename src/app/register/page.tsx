import { AuthShell } from "@/components/auth-shell";
import { RegisterBoard } from "@/components/register-board";

export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterBoard />
    </AuthShell>
  );
}
