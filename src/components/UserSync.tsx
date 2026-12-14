"use client";

import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import { syncUserSafe } from "@/lib/actions/users";

function UserSync() {
  const { isLoaded, isSignedIn } = useUser();

  useEffect(() => {
    const handleUserSync = async () => {
      if (isLoaded && isSignedIn) {
        const result = await syncUserSafe();
        if (!result.ok) {
          console.warn("User synchronization could not be completed.");
        }
      }
    };

    handleUserSync();
  }, [isLoaded, isSignedIn]);

  return null;
}

export default UserSync;
