import { SignUp } from '@clerk/clerk-react';

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-secondary px-4">
      <SignUp />
    </main>
  );
}