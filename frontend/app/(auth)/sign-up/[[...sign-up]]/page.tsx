import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-12">
      <SignUp
        signInUrl="/sign-in"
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
