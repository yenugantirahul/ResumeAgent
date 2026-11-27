import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-12">
      <SignIn
        signUpUrl="/sign-up"
        appearance={{
          variables: {
            colorPrimary: "#2563eb",
            borderRadius: "10px",
            fontFamily: "var(--font-geist-sans)",
          },
          elements: {
            cardBox: "shadow-none",
            card: "border border-border shadow-none",
          },
        }}
      />
    </main>
  );
}
