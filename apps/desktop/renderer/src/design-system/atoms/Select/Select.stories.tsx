import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../foundations/theme.css';
import { Select } from './Select';

const meta = {
  title: 'Atoms/Select',
  component: Select,
  args: { children: <><option>Polski</option><option>English</option></> },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
