import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../foundations/theme.css';
import { AppSidebarActions } from './AppSidebarActions';

const meta = {
  title: 'Organisms/AppSidebarActions', component: AppSidebarActions,
  decorators: [(Story) => <div className="w-80 bg-surface-app p-3"><Story /></div>],
  args: { languages: [{ Id: 'pl', Name: 'Polski' }, { Id: 'en', Name: 'English' }], language: 'pl', languageLabel: 'Język', importLabel: 'Import', exportLabel: 'Eksport', disconnectLabel: 'Rozłącz', canExport: true, connected: true },
} satisfies Meta<typeof AppSidebarActions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
