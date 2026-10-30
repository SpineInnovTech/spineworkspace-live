import { NeonAccountView } from "@/components/auth/neon-auth-view";

export default function AccountPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center p-6">
      <NeonAccountView />
    </main>
  );
}
