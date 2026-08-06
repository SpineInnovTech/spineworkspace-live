'use client';

import React from 'react';
import { WorkbenchShell } from '@/components/workbench/workbench-shell';

interface WorkbenchLayoutProps {
  children: React.ReactNode;
  params: Promise<{ role: string }>;
}

export default async function WorkbenchLayout({
  children,
  params,
}: WorkbenchLayoutProps) {
  const { role } = await params;

  return <WorkbenchShell role={role}>{children}</WorkbenchShell>;
}
