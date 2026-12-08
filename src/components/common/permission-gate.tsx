"use client";

import { useAuth } from "@/context/auth-context";

interface PermissionGateProps {
  policy: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function PermissionGate({
  policy,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { hasPermission, isLoading } = useAuth();

  if (isLoading) return null;
  if (!hasPermission(policy)) return <>{fallback}</>;

  return <>{children}</>;
}
