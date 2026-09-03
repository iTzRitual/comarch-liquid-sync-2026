import type { Meta, StoryObj } from '@storybook/react';
import '../../foundations/theme.css';
import { GitPanel } from './GitPanel';

const labels = {
  unavailable: 'Git niedostępny', installBefore: 'Zainstaluj narzędzia: ', installAfter: '.',
  title: 'Wersjonowanie i kopie zapasowe', description: 'Historia zmian i zdalna kopia szablonu.', enable: 'Włącz wersjonowanie', versions: 'wersji',
  uncommitted: 'niezatwierdzone zmiany', last: 'ostatnia', autoCommit: 'Auto-commit', autoCommitDescription: 'zapisuj wersję po każdej synchronizacji',
  autoPush: 'Auto-push', autoPushDescription: 'wypychaj do origin po commicie', remote: 'Zdalne repozytorium (origin)', remotePlaceholder: 'git@github.com:org/repo.git',
  save: 'Zapisz', checkpoint: 'Zatwierdź wersję', pull: 'Pobierz zmiany', confirmPull: 'Pobrać zmiany i zaktualizować lokalne pliki?', authHint: 'Uwierzytelnianie przez klucz SSH lub menedżer poświadczeń Git.',
  checkpointTitle: 'Nowy punkt kontrolny', checkpointMessage: 'Opis zmian', cancel: 'Anuluj', close: 'Zamknij', history: 'Historia wersji', noCommits: 'Brak commitów.',
  restoreTitle: 'Przywrócić tę wersję?', restoreDescription: 'Pliki wrócą do wybranej wersji.', restore: 'Przywróć', branches: 'Zarządzanie gałęziami', currentSuffix: ' (bieżąca)',
  switchBranch: 'Przełącz strumień', switchConfirm: 'Przełączyć strumień na gałąź {name}?', switchDiscardConfirm: 'Porzucić {count} wersji i przełączyć na {name}?', branchName: 'Nazwa gałęzi', createBranch: 'Utwórz gałąź',
};

const meta = { title: 'Organisms/GitPanel', component: GitPanel, parameters: { layout: 'padded' }, args: { labels, status: { available: true, isRepo: true, commitCount: 12, ahead: 2, branch: 'main', dirty: true, remote: 'git@github.com:liquidflow/theme.git', autoCommit: true, autoPush: false, lastCommit: { message: 'Sync: theme.liquid', relative: '2 min temu' } }, history: [{ hash: 'a1b2c3d', message: 'Sync: theme.liquid', iso: '2026-09-03T10:30:00Z' }, { hash: '9f8e7d6', message: 'Checkpoint', iso: '2026-09-02T16:00:00Z' }], branches: ['main', 'feature/header'] } } satisfies Meta<typeof GitPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Active: Story = {};
export const Disabled: Story = { args: { status: { available: true, isRepo: false }, history: [], branches: [] } };
export const Unavailable: Story = { args: { status: { available: false }, history: [], branches: [] } };
