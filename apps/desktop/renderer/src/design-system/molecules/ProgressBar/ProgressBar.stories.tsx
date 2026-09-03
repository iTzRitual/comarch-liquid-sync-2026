import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../foundations/theme.css';
import { ProgressBar } from './ProgressBar';

const meta = { title: 'Molecules/ProgressBar', component: ProgressBar, args: { label: 'Pobieranie plików ze sklepu', done: 48, total: 128 } } satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Determinate: Story = {};
export const Indeterminate: Story = { args: { done: undefined, total: undefined } };
