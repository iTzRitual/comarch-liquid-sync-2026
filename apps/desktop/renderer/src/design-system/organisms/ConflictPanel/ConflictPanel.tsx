import * as React from 'react';
import { Badge } from '../../atoms/Badge';
import { Button } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { CardShell } from '../../molecules/CardShell';
import { ConfirmButton, Dialog } from '../../molecules/Dialog';
import { ArrowDownToLine, ArrowUpFromLine, CheckCircle2, Download, Eye, FileWarning, Trash2, Upload } from '../../foundations/icons';

export interface ConflictFile { Mode: string | number; Name: string }
export interface ConflictItem { File: ConflictFile; Type: string; FileTs?: string | number; LocalTs?: string | number; RemoteTs?: string | number }
export interface DiffPreview { kind: string; rows?: Array<{ type: string; aLn?: number; bLn?: number; count?: number; line?: string }>; added?: number; removed?: number }
export interface ConflictPanelLabels {
  empty: string; mismatch: string; remoteMissing: string; localMissing: string;
  preview: string; download: string; upload: string; delete: string;
  downloadAll: string; uploadAll: string; confirmTitle: string; cancel: string; close: string;
  diffBinary: string; diffTooLarge: string; diffNoChanges: string; diffSummary: string; diffFold: string;
}
export interface ConflictPanelProps {
  mismatches: ConflictItem[];
  labels: ConflictPanelLabels;
  onPreview?: (item: ConflictItem) => Promise<DiffPreview | null>;
  onCommand?: (command: Record<string, unknown>) => void | Promise<void>;
}

const typeMeta = {
  Timestamp: { badge: 'warning' as const, icon: FileWarning, label: 'mismatch' as const },
  RemoteMissing: { badge: 'error' as const, icon: ArrowUpToLine, label: 'remoteMissing' as const },
  LocalMissing: { badge: 'error' as const, icon: ArrowDownToLine, label: 'localMissing' as const },
};

function ArrowUpToLine(props: React.ComponentProps<typeof ArrowUpFromLine>) {
  return <ArrowUpFromLine {...props} />;
}

function formatDate(value?: string | number) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

function interpolate(value: string, params: Record<string, unknown>) {
  return value.replace(/\{(\w+)\}/g, (match, key) => key in params ? String(params[key]) : match);
}

export function ConflictPanel({ mismatches, labels, onPreview, onCommand }: ConflictPanelProps) {
  const [dialog, setDialog] = React.useState<{ open: boolean; title: string; preview: DiffPreview | null }>({ open: false, title: '', preview: null });
  const preview = async (item: ConflictItem) => setDialog({ open: true, title: `${item.File.Mode}/${item.File.Name}`, preview: await onPreview?.(item) || null });
  const confirm = (label: string, command: Record<string, unknown>, icon: React.ReactNode, variant: 'outline' | 'destructive' = 'outline') => (
    <ConfirmButton variant={variant} size="sm" title={labels.confirmTitle} description={label} cancelLabel={labels.cancel} confirmLabel={label} closeLabel={labels.close} onConfirm={() => onCommand?.(command)}>{icon}{label}</ConfirmButton>
  );

  let diffBody: React.ReactNode = null;
  const current = dialog.preview;
  if (!current || current.kind === 'binary') diffBody = <Text tone="secondary">{labels.diffBinary}</Text>;
  else if (current.kind === 'tooLarge') diffBody = <Text tone="secondary">{labels.diffTooLarge}</Text>;
  else {
    const rows = current.rows || [];
    diffBody = <div className="max-h-[60vh] overflow-auto rounded-lg border border-border bg-surface-muted p-3 font-mono text-[12px] leading-5">{rows.length === 0 ? <Text tone="secondary">{labels.diffNoChanges}</Text> : rows.map((row, index) => row.type === 'fold' ? <div key={index} className="text-text-muted">{interpolate(labels.diffFold, { count: row.count })}</div> : <div key={index} className="whitespace-pre"><span className="mr-3 inline-block w-8 text-right tabular-nums text-text-muted">{row.type === 'del' ? row.aLn : row.bLn}</span><span className={row.type === 'add' ? 'text-feedback-success' : row.type === 'del' ? 'text-feedback-error' : 'text-text-primary'}>{row.type === 'add' ? '+' : row.type === 'del' ? '-' : ' '} {row.line}</span></div>)}</div>;
  }

  if (mismatches.length === 0) return <div className="flex h-full flex-col items-center justify-center gap-3 py-10"><CheckCircle2 className="h-9 w-9 text-feedback-success" aria-hidden="true" /><Text tone="secondary">{labels.empty}</Text></div>;
  return (
    <div className="flex flex-col gap-3 py-2">
      <div className="flex justify-end gap-2">{confirm(labels.downloadAll, { comm: 'downloadAll' }, <Download className="h-4 w-4" aria-hidden="true" />)}{confirm(labels.uploadAll, { comm: 'uploadAll' }, <Upload className="h-4 w-4" aria-hidden="true" />)}</div>
      {mismatches.map((item) => {
        const meta = typeMeta[item.Type as keyof typeof typeMeta] || typeMeta.Timestamp;
        const Icon = meta.icon;
        const path = `${item.File.Mode}/${item.File.Name}`;
        return <CardShell key={path} className="flex flex-wrap items-center gap-3 p-3"><Icon className="h-4 w-4 shrink-0 text-text-secondary" aria-hidden="true" /><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><Text as="code" variant="label-md" className="truncate">{path}</Text><Badge variant={meta.badge}>{labels[meta.label]}</Badge></div><Text as="p" variant="caption-md" tone="secondary" className="mt-1">{formatDate(item.FileTs)} · {formatDate(item.LocalTs)} · {formatDate(item.RemoteTs)}</Text></div><div className="flex gap-2"><Button variant="ghost" size="sm" onClick={() => preview(item)}><Eye className="h-4 w-4" aria-hidden="true" />{labels.preview}</Button>{(item.Type === 'Timestamp' || item.Type === 'LocalMissing') && confirm(labels.download, { comm: 'download', file: item.File }, <Download className="h-4 w-4" aria-hidden="true" />)}{(item.Type === 'Timestamp' || item.Type === 'RemoteMissing') && confirm(labels.upload, { comm: 'upload', file: item.File, type: item.Type }, <Upload className="h-4 w-4" aria-hidden="true" />)}{item.Type === 'RemoteMissing' && confirm(labels.delete, { comm: 'removeLocal', file: item.File }, <Trash2 className="h-4 w-4" aria-hidden="true" />, 'destructive')}{item.Type === 'LocalMissing' && confirm(labels.delete, { comm: 'removeRemote', file: item.File }, <Trash2 className="h-4 w-4" aria-hidden="true" />, 'destructive')}</div></CardShell>;
      })}
      <Dialog open={dialog.open} onOpenChange={(open) => setDialog((value) => ({ ...value, open }))} title={dialog.title} closeLabel={labels.close} className="w-[min(92vw,52rem)]">{diffBody}{current?.kind === 'text' && <Text variant="caption-md" tone="secondary">{current.added === 0 && current.removed === 0 ? labels.diffNoChanges : interpolate(labels.diffSummary, { added: current.added, removed: current.removed })}</Text>}</Dialog>
    </div>
  );
}
