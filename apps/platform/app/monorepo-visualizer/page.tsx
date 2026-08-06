import { MonorepoVisualizer } from '@/components/MonorepoVisualizer';

export const metadata = {
  title: 'Monorepo Architecture',
  description: 'Interactive visualization of the platform monorepo structure',
};

export default function Page() {
  return <MonorepoVisualizer />;
}
