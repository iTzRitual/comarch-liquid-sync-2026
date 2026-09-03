import { Button } from '../../atoms/Button';
import { Select } from '../../atoms/Select';
import { Text } from '../../atoms/Text';
import { Download, Upload } from '../../foundations/icons';

export interface SidebarLanguage { Id: string; Name: string }
export interface AppSidebarActionsProps {
  languages: SidebarLanguage[];
  language: string;
  languageLabel: string;
  importLabel: string;
  exportLabel: string;
  disconnectLabel?: string;
  canExport?: boolean;
  connected?: boolean;
  onLanguageChange?: (id: string) => void;
  onImport?: () => void;
  onExport?: () => void;
  onDisconnect?: () => void;
}

export function AppSidebarActions({
  languages, language, languageLabel, importLabel, exportLabel, disconnectLabel,
  canExport, connected, onLanguageChange, onImport, onExport, onDisconnect,
}: AppSidebarActionsProps) {
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-3">
      <div className="flex items-center gap-2">
        <Text variant="caption-md" tone="secondary" className="shrink-0">{languageLabel}</Text>
        <Select value={language} onChange={(event) => onLanguageChange?.(event.target.value)} className="h-8 min-w-0 flex-1 text-[12px]">
          {languages.map((item) => <option key={item.Id} value={item.Id}>{item.Name}</option>)}
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="ghost" size="sm" onClick={onImport}><Download className="h-4 w-4" aria-hidden="true" />{importLabel}</Button>
        <Button variant="ghost" size="sm" onClick={onExport} disabled={!canExport}><Upload className="h-4 w-4" aria-hidden="true" />{exportLabel}</Button>
      </div>
      {connected && disconnectLabel && <Button variant="outline" size="sm" onClick={onDisconnect}>{disconnectLabel}</Button>}
    </div>
  );
}
