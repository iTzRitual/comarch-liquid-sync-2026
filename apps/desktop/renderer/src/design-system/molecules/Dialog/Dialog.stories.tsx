import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../foundations/theme.css';
import { ConfirmButton } from './Dialog';

const meta = {
  title: 'Molecules/ConfirmButton', component: ConfirmButton,
  args: { title: 'Czy na pewno?', description: 'Tej operacji nie można cofnąć.', cancelLabel: 'Anuluj', confirmLabel: 'Usuń', closeLabel: 'Zamknij', variant: 'destructive', children: 'Usuń sklep', onConfirm: () => {} },
} satisfies Meta<typeof ConfirmButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
