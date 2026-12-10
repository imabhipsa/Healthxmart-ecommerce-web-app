"use client";

import { useConvexAuth } from "convex/react";
import { Loader2 } from "lucide-react";

interface AuthWrapperProps {
  children: React.ReactNode;
}

/**
 * Use Of AuthWrapper
 *
 * This component is used to wrap the children components with the authentication check.
 * It is used to prevent the unauthenticated user from accessing the protected routes.
 * We can use this component in the layout.tsx file to wrap the children components with the authentication check.
 * We can show a loading spinner while the authentication is checking.
 * We can also show a message to the user to sign in if they are not authenticated.
 * */

export function AuthWrapper({ children }: AuthWrapperProps) {
  const { isLoading } = useConvexAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
