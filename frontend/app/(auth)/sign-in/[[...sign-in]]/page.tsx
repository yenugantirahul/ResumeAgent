import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import AuthFrame from "@/components/AuthFrame";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function SignInPage() {
  return (
    <AuthFrame
      title="Welcome back to your application workspace."
      description="Pick up where you left off and review every resume report in one focused place."
    >
      <SignIn
        signUpUrl="/sign-up"
        appearance={{
          variables: {
            colorPrimary: "var(--primary)",
            colorBackground: "var(--card)",
            colorForeground: "var(--foreground)",
            colorNeutral: "var(--muted-foreground)",
            colorDanger: "var(--danger)",
            borderRadius: "6px",
            fontFamily: "var(--font-geist)",
          },
          elements: {
            rootBox: "w-full",
            cardBox: "w-full shadow-none",
            card: "w-full border border-border shadow-sm",
            headerTitle: "tracking-[-0.025em]",
            headerSubtitle: "text-muted-foreground",
            formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-none",
            footerActionLink: "text-foreground hover:text-foreground",
          },
        }}
      />
    </AuthFrame>
  );
}
