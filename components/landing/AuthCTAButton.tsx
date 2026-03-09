"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Props = {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  children: React.ReactNode;
  mode?: "sign-in" | "sign-up";
};

export default function AuthCTAButton({
  variant = "default",
  size = "default",
  className,
  children,
  mode = "sign-up",
}: Props) {
  const { isSignedIn } = useAuth();
  const router = useRouter();

  const handleClick = () => {
    router.push(isSignedIn ? "/dashboard" : mode === "sign-in" ? "/sign-in" : "/sign-up");
  };

  return (
    <Button variant={variant} size={size} className={className} onClick={handleClick}>
      {children}
    </Button>
  );
}
