import { WorkspaceShell } from '@/components/workspace-shell';

export const metadata = {
  title: 'Workspace | IntegrateWise',
  description: 'Your adaptive operational workspace',
};

export default function WorkspacePage() {
  // In production, these would come from auth context/database
  const mockUser = {
    role: 'Sales Manager',
    department: 'Sales',
    organization: 'Acme Corp',
  };

  return (
    <main className="container mx-auto py-8">
      <WorkspaceShell
        role={mockUser.role}
        department={mockUser.department}
        organization={mockUser.organization}
      />
    </main>
  );
}
