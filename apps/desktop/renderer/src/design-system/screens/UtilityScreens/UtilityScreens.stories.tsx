import type { Meta, StoryObj } from '@storybook/react-vite';
import '../../foundations/theme.css';
import { AppSidebarActions } from '../../organisms/AppSidebarActions';
import { LoadingScreen, ShopExportScreen, ShopImportScreen, ShopLoginScreen, TemplateUnlockScreen, WelcomeScreen } from './UtilityScreens';

const shops = [
  { Id: 'demo-1', Name: 'Ogródek Dziadunia', Url: 'https://ogrodek.comarch.pl/sklep', SavePassword: true },
  { Id: 'demo-2', Name: 'Topaz Testowy', Url: 'https://topaz.example.com' },
];
const sidebarLabels = { shops: 'Sklepy', addShop: 'Dodaj sklep', collapseSidebar: 'Zwiń panel boczny', resizeSidebar: 'Zmień szerokość panelu bocznego', emptyShops: 'Brak sklepów' };
const sidebarFooter = <AppSidebarActions languages={[{ Id: 'pl', Name: 'Polski' }, { Id: 'en', Name: 'English' }]} language="pl" languageLabel="Język" importLabel="Import" exportLabel="Eksport" disconnectLabel="Rozłącz" canExport connected />;
const layout = { shops, currentShopId: 'demo-1', sidebarLabels, sidebarFooter };

const meta = { title: 'Screens/RemainingFlows', component: WelcomeScreen, parameters: { layout: 'fullscreen' }, decorators: [(Story) => <div style={{ height: '100vh' }}><Story /></div>] } satisfies Meta<typeof WelcomeScreen>;
export default meta;
type Story = StoryObj;

export const Welcome: Story = { render: () => <WelcomeScreen {...layout} title="Liquid Flow" description="Wybierz sklep z listy lub dodaj nowy, aby rozpocząć." actionLabel="Dodaj sklep" /> };
export const ShopLogin: Story = { render: () => <ShopLoginScreen {...layout} shop={shops[0]} labels={{ title: shops[0].Name, description: 'Zaloguj się ponownie, aby przełączyć na ten sklep.', url: 'Adres URL', password: 'Hasło', savePassword: 'Zapamiętaj hasło', submit: 'Zaloguj się', cancel: 'Anuluj', remove: 'Usuń', confirmRemove: 'Usunąć sklep?', close: 'Zamknij' }} /> };
export const TemplateUnlock: Story = { render: () => <TemplateUnlockScreen {...layout} template={{ Id: 3, Name: 'One Page Shop 2024.1' }} labels={{ title: 'Ten szablon wymaga hasła', password: 'Hasło', savePassword: 'Zapamiętaj hasło', submit: 'Odblokuj', cancel: 'Anuluj' }} /> };
export const ExportShops: Story = { render: () => <ShopExportScreen {...layout} labels={{ title: 'Eksport sklepów', description: 'Wybierz sklepy do wyeksportowania i opcjonalnie ustaw hasło pakietu.', shops: 'Sklepy', selectAll: 'Zaznacz wszystkie', clearAll: 'Odznacz wszystkie', passphrase: 'Hasło pakietu (opcjonalne)', hint: 'Puste = eksport bez zapisanych haseł.', submit: 'Eksportuj', cancel: 'Anuluj' }} /> };
export const ImportShops: Story = { render: () => <ShopImportScreen {...layout} labels={{ title: 'Import sklepów', description: 'Wybierz plik konfiguracji i sprawdź jego zawartość.', file: 'Ścieżka pliku', choose: 'Wybierz', passphrase: 'Hasło pakietu (opcjonalne)', load: 'Wczytaj', shops: 'Sklepy w pakiecie', encrypted: 'Zaszyfrowany', exists: 'już istnieje', skip: 'Pomiń', update: 'Nadpisz', rename: 'Zmień nazwę', submit: 'Importuj', cancel: 'Anuluj' }} onChooseFile={async () => ({ path: '/Users/demo/sklepy.lfshops', json: '{}' })} onPreview={async () => ({ encrypted: true, shops: [{ Name: 'Ogródek Dziadunia', Url: 'https://ogrodek.comarch.pl', exists: true }, { Name: 'Nowy Sklep', Url: 'https://nowy.example.com' }] })} /> };
export const Loading: Story = { render: () => <LoadingScreen label="Ładowanie aplikacji…" /> };
