"use client";

import { ConfigManager } from "./config-manager";

export default function SettingsPage() {
  return (
    <div className="space-y-4 p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Site Settings</h2>
      <ConfigManager />
    </div>
  );
}
