import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../foundations/theme.css';
import { ConflictPanel } from './ConflictPanel';

const labels = { empty: 'Wszystko zsynchronizowane — brak konfliktów.', mismatch: 'Pliki nie są zgodne', remoteMissing: 'Brak zdalnie', localMissing: 'Brak lokalnie', preview: 'Podgląd', download: 'Pobierz', upload: 'Wyślij', delete: 'Usuń', downloadAll: 'Pobierz wszystko', uploadAll: 'Wyślij wszystko', confirmTitle: 'Czy na pewno?', cancel: 'Anuluj', close: 'Zamknij', diffBinary: 'Plik binarny', diffTooLarge: 'Plik jest zbyt duży', diffNoChanges: 'Brak różnic', diffSummary: '+{added} −{removed}', diffFold: '… {count} niezmienionych wierszy' };
const meta = { title: 'Organisms/ConflictPanel', component: ConflictPanel, args: { labels, mismatches: [{ File: { Mode: 'assets', Name: 'theme.css' }, Type: 'Timestamp', FileTs: Date.now(), LocalTs: Date.now(), RemoteTs: Date.now() }] } } satisfies Meta<typeof ConflictPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const WithConflict: Story = {};
export const Empty: Story = { args: { mismatches: [] } };
