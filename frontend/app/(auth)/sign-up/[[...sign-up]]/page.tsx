import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import AuthFrame from "@/components/AuthFrame";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignUpPage() {
  return (
    <AuthFrame
      title="Build a stronger application before you submit it."
      description="Create your workspace, compare your resume with the role, and focus on the improvements that matter."
    >
      <SignUp
        signInUrl="/sign-in"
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
