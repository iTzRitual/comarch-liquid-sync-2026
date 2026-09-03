import * as React from 'react';
import { AppShell } from '../../templates/AppShell';
import { ContentSurface } from '../../templates/ContentSurface';
import { Sidebar, type SidebarShop } from '../../organisms/Sidebar';
import { useResizableSidebar } from '../../foundations/useResizableSidebar';
import { Button } from '../../atoms/Button';
import { Input } from '../../atoms/Input';
import { Checkbox } from '../../atoms/Checkbox';
import { Select } from '../../atoms/Select';
import { Text } from '../../atoms/Text';
import { Badge } from '../../atoms/Badge';
import { CardShell } from '../../molecules/CardShell';
import { FormField } from '../../molecules/FormField';
import { SwitchField } from '../../molecules/SwitchField';
import { ConfirmButton } from '../../molecules/Dialog';
import { FileText, Loader2, Lock, Store, Trash2, Upload, Download } from '../../foundations/icons';

export interface UtilitySidebarLabels {
  shops: string;
  addShop: string;
  collapseSidebar: string;
  resizeSidebar: string;
  emptyShops?: string;
}

export interface UtilityScreenProps {
  shops: SidebarShop[];
  currentShopId?: string;
  sidebarLabels: UtilitySidebarLabels;
  sidebarFooter?: React.ReactNode;
  sidebarStorageKey?: string;
  onSelectShop?: (shop: SidebarShop) => void;
  onAddShop?: () => void;
}

function UtilityLayout({ children, shops, currentShopId, sidebarLabels, sidebarFooter, sidebarStorageKey, onSelectShop, onAddShop }: UtilityScreenProps & { children: React.ReactNode }) {
  const { width, collapsed, resizing, beginResize, collapse } = useResizableSidebar({ storageKey: sidebarStorageKey });
  return (
    <AppShell sidebarWidth={width} sidebarCollapsed={collapsed} sidebarResizing={resizing} onSidebarResizeStart={beginResize} resizeHandleLabel={sidebarLabels.resizeSidebar} sidebar={
      <Sidebar shops={shops} currentShopId={currentShopId} label={sidebarLabels.shops} addLabel={sidebarLabels.addShop} collapseLabel={sidebarLabels.collapseSidebar} emptyLabel={sidebarLabels.emptyShops} onSelectShop={onSelectShop} onAddShop={onAddShop} onCollapse={collapse} footer={sidebarFooter} className="pt-12" />
    }>
      <ContentSurface center className="p-8">{children}</ContentSurface>
    </AppShell>
  );
}

export interface LoadingScreenProps { label: string }
export function LoadingScreen({ label }: LoadingScreenProps) {
  return <div className="flex h-full items-center justify-center bg-surface-app"><div className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin text-interactive-primary" aria-hidden="true" /><Text tone="secondary">{label}</Text></div></div>;
}

export interface WelcomeScreenProps extends UtilityScreenProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction?: () => void;
}
export function WelcomeScreen({ title, description, actionLabel, onAction, ...layout }: WelcomeScreenProps) {
  return <UtilityLayout {...layout}><div className="flex max-w-md flex-col items-center gap-5 text-center"><div className="flex h-14 w-14 items-center justify-center rounded-xl bg-surface-muted"><Store className="h-7 w-7 text-interactive-primary" aria-hidden="true" /></div><div className="flex flex-col gap-2"><Text as="h1" variant="heading-lg">{title}</Text><Text as="p" variant="body-md" tone="secondary">{description}</Text></div><Button onClick={onAction}>{actionLabel}</Button></div></UtilityLayout>;
}

export interface ShopLoginLabels {
  title: string; description: string; url: string; password: string; savePassword: string;
  submit: string; cancel: string; remove: string; confirmRemove: string; close: string;
}
export interface ShopLoginScreenProps extends UtilityScreenProps {
  shop: SidebarShop & { SavePassword?: boolean };
  labels: ShopLoginLabels;
  onSubmit?: (values: { url: string; password: string; savePassword: boolean }) => void | Promise<void>;
  onCancel?: () => void;
  onRemove?: () => void | Promise<void>;
}
export function ShopLoginScreen({ shop, labels, onSubmit, onCancel, onRemove, ...layout }: ShopLoginScreenProps) {
  const [url, setUrl] = React.useState(shop.Url);
  const [password, setPassword] = React.useState('');
  const [savePassword, setSavePassword] = React.useState(Boolean(shop.SavePassword));
  const [busy, setBusy] = React.useState(false);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!password || busy) return; setBusy(true); try { await onSubmit?.({ url, password, savePassword }); } finally { setBusy(false); } };
  return <UtilityLayout {...layout} currentShopId={shop.Id}><CardShell className="w-full max-w-md p-6"><form className="flex flex-col gap-5" onSubmit={submit}><div className="flex flex-col gap-1"><Text as="h1" variant="heading-lg">{labels.title}</Text><Text as="p" variant="body-sm" tone="secondary">{labels.description}</Text></div><FormField label={labels.url} htmlFor="shop-login-url"><Input id="shop-login-url" type="url" value={url} onChange={(event) => setUrl(event.target.value)} /></FormField><FormField label={labels.password} htmlFor="shop-login-password"><Input id="shop-login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></FormField><SwitchField label={labels.savePassword} checked={savePassword} onCheckedChange={setSavePassword} /><div className="flex items-center gap-2"><Button type="submit" disabled={!password || busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{labels.submit}</Button><Button variant="outline" onClick={onCancel}>{labels.cancel}</Button>{onRemove && <ConfirmButton className="ml-auto" variant="destructive" title={labels.confirmRemove} description={shop.Name} cancelLabel={labels.cancel} confirmLabel={labels.remove} closeLabel={labels.close} onConfirm={onRemove}><Trash2 className="h-4 w-4" aria-hidden="true" />{labels.remove}</ConfirmButton>}</div></form></CardShell></UtilityLayout>;
}

export interface TemplateUnlockLabels { title: string; password: string; savePassword: string; submit: string; cancel: string }
export interface TemplateUnlockScreenProps extends UtilityScreenProps {
  template: { Id: string | number; Name: string };
  labels: TemplateUnlockLabels;
  onSubmit?: (values: { password: string; savePassword: boolean }) => void | Promise<void>;
  onCancel?: () => void;
}
export function TemplateUnlockScreen({ template, labels, onSubmit, onCancel, ...layout }: TemplateUnlockScreenProps) {
  const [password, setPassword] = React.useState(''); const [savePassword, setSavePassword] = React.useState(false); const [busy, setBusy] = React.useState(false);
  const submit = async (event: React.FormEvent) => { event.preventDefault(); if (!password || busy) return; setBusy(true); try { await onSubmit?.({ password, savePassword }); } finally { setBusy(false); } };
  return <UtilityLayout {...layout}><CardShell className="w-full max-w-md p-6"><form className="flex flex-col gap-5" onSubmit={submit}><div className="flex items-center gap-3"><Lock className="h-5 w-5 text-feedback-warning" aria-hidden="true" /><div><Text as="h1" variant="heading-lg">{template.Name}</Text><Text as="p" variant="body-sm" tone="secondary">{labels.title}</Text></div></div><FormField label={labels.password} htmlFor="template-password"><Input id="template-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></FormField><SwitchField label={labels.savePassword} checked={savePassword} onCheckedChange={setSavePassword} /><div className="flex gap-2"><Button type="submit" disabled={!password || busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{labels.submit}</Button><Button variant="outline" onClick={onCancel}>{labels.cancel}</Button></div></form></CardShell></UtilityLayout>;
}

export interface ExportLabels { title: string; description: string; shops: string; selectAll: string; clearAll: string; passphrase: string; hint: string; submit: string; cancel: string }
export interface ShopExportScreenProps extends UtilityScreenProps { labels: ExportLabels; onExport?: (data: { ids: string[]; passphrase: string }) => void | Promise<void>; onCancel?: () => void }
export function ShopExportScreen({ labels, onExport, onCancel, shops, ...layout }: ShopExportScreenProps) {
  const [selected, setSelected] = React.useState(() => new Set(shops.map((shop) => shop.Id))); const [passphrase, setPassphrase] = React.useState(''); const [busy, setBusy] = React.useState(false);
  const submit = async () => { if (!selected.size || busy) return; setBusy(true); try { await onExport?.({ ids: [...selected], passphrase }); } finally { setBusy(false); } };
  return <UtilityLayout {...layout} shops={shops}><CardShell className="flex w-full max-w-lg flex-col gap-5 p-6"><div className="flex flex-col gap-1"><Text as="h1" variant="heading-lg">{labels.title}</Text><Text as="p" variant="body-sm" tone="secondary">{labels.description}</Text></div><div className="flex items-center justify-between"><Text variant="label-md">{labels.shops}</Text><Button variant="ghost" size="sm" onClick={() => setSelected(selected.size === shops.length ? new Set() : new Set(shops.map((shop) => shop.Id)))}>{selected.size === shops.length ? labels.clearAll : labels.selectAll}</Button></div><div className="flex max-h-56 flex-col gap-1 overflow-y-auto rounded-lg border border-border p-2">{shops.map((shop) => <label key={shop.Id} className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-surface-muted"><Checkbox checked={selected.has(shop.Id)} onChange={() => setSelected((current) => { const next = new Set(current); next.has(shop.Id) ? next.delete(shop.Id) : next.add(shop.Id); return next; })} /><span className="min-w-0"><Text as="span" variant="label-md" className="block truncate">{shop.Name}</Text><Text as="span" variant="caption-md" tone="secondary" className="block truncate">{shop.Url}</Text></span></label>)}</div><FormField label={labels.passphrase} htmlFor="export-passphrase" hint={labels.hint}><Input id="export-passphrase" type="password" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} /></FormField><div className="flex justify-end gap-2"><Button variant="outline" onClick={onCancel} disabled={busy}>{labels.cancel}</Button><Button onClick={submit} disabled={!selected.size || busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}{labels.submit}</Button></div></CardShell></UtilityLayout>;
}

export interface ImportShopPreview { Name: string; Url: string; exists?: boolean }
export interface ImportPreview { encrypted?: boolean; shops: ImportShopPreview[] }
export interface ImportLabels { title: string; description: string; file: string; choose: string; passphrase: string; load: string; shops: string; encrypted: string; exists: string; skip: string; update: string; rename: string; submit: string; cancel: string }
export interface ShopImportScreenProps extends UtilityScreenProps { labels: ImportLabels; onChooseFile?: () => Promise<{ canceled?: boolean; json?: string; path?: string } | void>; onPreview?: (data: { json: string; passphrase: string }) => Promise<ImportPreview | void>; onImport?: (data: { json: string; passphrase: string; selections: { Name: string; action: string }[] }) => void | Promise<void>; onCancel?: () => void }
export function ShopImportScreen({ labels, onChooseFile, onPreview, onImport, onCancel, ...layout }: ShopImportScreenProps) {
  const [json, setJson] = React.useState(''); const [path, setPath] = React.useState(''); const [passphrase, setPassphrase] = React.useState(''); const [preview, setPreview] = React.useState<ImportPreview | null>(null); const [selected, setSelected] = React.useState(new Set<string>()); const [actions, setActions] = React.useState<Record<string, string>>({}); const [busy, setBusy] = React.useState(false);
  const choose = async () => { const result = await onChooseFile?.(); if (result && !result.canceled) { setJson(result.json || ''); setPath(result.path || ''); setPreview(null); } };
  const load = async () => { if (!json || busy) return; setBusy(true); try { const result = await onPreview?.({ json, passphrase }); if (result) { setPreview(result); setSelected(new Set(result.shops.filter((shop) => !shop.exists).map((shop) => shop.Name))); setActions(Object.fromEntries(result.shops.filter((shop) => shop.exists).map((shop) => [shop.Name, 'skip']))); } } finally { setBusy(false); } };
  const submit = async () => { if (!preview || busy) return; setBusy(true); try { await onImport?.({ json, passphrase, selections: preview.shops.map((shop) => ({ Name: shop.Name, action: shop.exists ? (actions[shop.Name] === 'rename' ? 'add' : actions[shop.Name] || 'skip') : (selected.has(shop.Name) ? 'add' : 'skip') })) }); } finally { setBusy(false); } };
  return <UtilityLayout {...layout}><CardShell className="flex w-full max-w-xl flex-col gap-5 p-6"><div className="flex flex-col gap-1"><Text as="h1" variant="heading-lg">{labels.title}</Text><Text as="p" variant="body-sm" tone="secondary">{labels.description}</Text></div><FormField label={labels.file} htmlFor="import-file"><div className="flex gap-2"><Input id="import-file" value={path} readOnly placeholder="liquidflow-shops.lfshops" /><Button variant="outline" onClick={choose}><FileText className="h-4 w-4" aria-hidden="true" />{labels.choose}</Button></div></FormField><FormField label={labels.passphrase} htmlFor="import-passphrase"><div className="flex gap-2"><Input id="import-passphrase" type="password" value={passphrase} onChange={(event) => setPassphrase(event.target.value)} /><Button onClick={load} disabled={!json || busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}{labels.load}</Button></div></FormField>{preview && <div className="flex flex-col gap-2 border-t border-border pt-4"><div className="flex items-center justify-between"><Text variant="label-md">{labels.shops}</Text>{preview.encrypted && <Badge variant="neutral">{labels.encrypted}</Badge>}</div><div className="flex max-h-56 flex-col gap-1 overflow-y-auto rounded-lg border border-border p-2">{preview.shops.map((shop) => shop.exists ? <div key={shop.Name} className="flex items-center gap-2 rounded-md bg-surface-muted p-2"><span className="min-w-0 flex-1"><Text as="span" variant="label-md" className="truncate">{shop.Name}</Text> <Badge variant="warning">{labels.exists}</Badge></span><Select value={actions[shop.Name] || 'skip'} onChange={(event) => setActions((current) => ({ ...current, [shop.Name]: event.target.value }))} className="h-8 text-[12px]"><option value="skip">{labels.skip}</option><option value="update">{labels.update}</option><option value="rename">{labels.rename}</option></Select></div> : <label key={shop.Name} className="flex cursor-pointer items-center gap-3 rounded-md p-2 hover:bg-surface-muted"><Checkbox checked={selected.has(shop.Name)} onChange={() => setSelected((current) => { const next = new Set(current); next.has(shop.Name) ? next.delete(shop.Name) : next.add(shop.Name); return next; })} /><span className="min-w-0"><Text as="span" variant="label-md" className="block truncate">{shop.Name}</Text><Text as="span" variant="caption-md" tone="secondary" className="block truncate">{shop.Url}</Text></span></label>)}</div></div>}<div className="flex justify-end gap-2"><Button variant="outline" onClick={onCancel} disabled={busy}>{labels.cancel}</Button><Button onClick={submit} disabled={!preview || busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}{labels.submit}</Button></div></CardShell></UtilityLayout>;
}
