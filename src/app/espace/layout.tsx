"use client";

import { PortalSession } from "@/components/portal/portal-session";
import type { ReactNode } from "react";

export default function EspaceLayout({ children }: { children: ReactNode }) {
  return <PortalSession>{children}</PortalSession>;
}
