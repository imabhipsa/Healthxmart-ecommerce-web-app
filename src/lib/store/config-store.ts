"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { SiteConfig } from "@/convex/config";
import { useEffect } from "react";
import { Id } from "@/convex/_generated/dataModel";

export type ConfigDocument = SiteConfig & {
  _id: Id<"siteConfig">;
  _creationTime: number;
};

export function useConfigStore() {
  const config = useQuery(api.config.get) as ConfigDocument | null;
  const initializeConfig = useMutation(api.config.initialize);
  const updateConfig = useMutation(api.config.update);
  const resetConfig = useMutation(api.config.reset);

  // Initialize config if it doesn't exist
  useEffect(() => {
    if (config === null) {
      initializeConfig();
    }
  }, [config, initializeConfig]);

  return {
    config,
    updateConfig: async (newConfig: Partial<SiteConfig>) => {
      await updateConfig(newConfig);
    },
    resetConfig: async () => {
      await resetConfig();
    },
  };
}
