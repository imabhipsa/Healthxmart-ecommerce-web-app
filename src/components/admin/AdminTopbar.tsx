"use client";

import { UserButton } from "@clerk/nextjs";
import { Doc } from "../../../convex/_generated/dataModel";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { ArrowLeftFromLine } from "lucide-react";

interface AdminTopbarProps {
  user: Doc<"users">;
}

export function AdminTopbar({ user }: AdminTopbarProps) {
  const router = useRouter();

  return (
    <div className="h-16 border-b flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-x-2 md:gap-x-4 md:ml-0 ml-12">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push("/")}
          title="Back to Store"
          className="hidden md:flex"
        >
          <ArrowLeftFromLine className="h-5 w-5" />
        </Button>
        <div>
          <p className="text-sm truncate max-w-[150px] md:max-w-none">
            Welcome,{" "}
            <span className="font-medium hidden md:inline">{user.name}</span>
            <span className="font-medium md:hidden">
              {user.name.split(" ")[0]}
            </span>
          </p>
          <p className="text-xs text-muted-foreground hidden md:block">
            Admin Panel
          </p>
        </div>
      </div>
      <div className="flex items-center gap-x-2 md:gap-x-4">
        <ModeToggle />
        <UserButton afterSignOutUrl="/" />
      </div>
    </div>
  );
}
