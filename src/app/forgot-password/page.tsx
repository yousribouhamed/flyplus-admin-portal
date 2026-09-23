import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordBoard } from "@/components/forgot-password-board";

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordBoard />
    </AuthShell>
  );
}
