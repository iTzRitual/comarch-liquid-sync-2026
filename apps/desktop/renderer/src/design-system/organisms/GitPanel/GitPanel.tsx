import * as React from 'react';
import { Badge } from '../../atoms/Badge';
import { Button } from '../../atoms/Button';
import { Input } from '../../atoms/Input';
import { Label } from '../../atoms/Label';
import { Switch } from '../../atoms/Switch';
import { Text } from '../../atoms/Text';
import { CardShell } from '../../molecules/CardShell';
import { ConfirmButton, Dialog } from '../../molecules/Dialog';
import {
  Check, Cloud, DownloadCloud, GitBranch, GitCommit, GitMerge,
  History, Loader2, Plus, Power, RotateCcw, UploadCloud,
} from '../../foundations/icons';

export interface GitStatus {
  available?: boolean;
  isRepo?: boolean;
  commitCount?: number;
  ahead?: number;
  branch?: string;
  dirty?: boolean;
  remote?: string;
  autoCommit?: boolean;
  autoPush?: boolean;
  lastCommit?: { message?: string; relative?: string };
}

export interface GitHistoryItem { hash: string; message: string; iso: string }

export interface GitPanelLabels {
  unavailable: string; installBefore: string; installAfter: string;
  title: string; description: string; enable: string; versions: string;
  uncommitted: string; last: string; autoCommit: string; autoCommitDescription: string;
  autoPush: string; autoPushDescription: string; remote: string; remotePlaceholder: string;
  save: string; checkpoint: string; pull: string; confirmPull: string; authHint: string;
  checkpointTitle: string; checkpointMessage: string; cancel: string; close: string;
  history: string; noCommits: string; restoreTitle: string; restoreDescription: string;
  restore: string; branches: string; currentSuffix: string; switchBranch: string;
  switchConfirm: string; switchDiscardConfirm: string; branchName: string; createBranch: string;
}

export interface GitPanelProps {
  status: GitStatus | null;
  history: GitHistoryItem[];
  branches: string[];
  labels: GitPanelLabels;
  busy?: boolean;
  onEnable?: () => void | Promise<void>;
  onSettingsChange?: (patch: { autoCommit?: boolean; autoPush?: boolean }) => void | Promise<void>;
  onSaveRemote?: (remote: string) => void | Promise<void>;
  onCheckpoint?: (message: string) => void | Promise<void>;
  onPush?: () => void | Promise<void>;
  onPull?: () => void | Promise<void>;
  onRestore?: (hash: string) => void | Promise<void>;
  onSwitchBranch?: (name: string, discard: boolean) => void | Promise<void>;
  onCreateBranch?: (name: string) => void | Promise<void>;
}

function interpolate(value: string, params: Record<string, unknown>) {
  return value.replace(/\{(\w+)\}/g, (match, key) => key in params ? String(params[key]) : match);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function GitPanel({
  status, history, branches, labels, busy = false, onEnable, onSettingsChange,
  onSaveRemote, onCheckpoint, onPush, onPull, onRestore, onSwitchBranch, onCreateBranch,
}: GitPanelProps) {
  const [remote, setRemote] = React.useState(status?.remote || '');
  const [checkpointOpen, setCheckpointOpen] = React.useState(false);
  const [checkpointMessage, setCheckpointMessage] = React.useState('');
  const [branchName, setBranchName] = React.useState('');

  React.useEffect(() => setRemote(status?.remote || ''), [status?.remote]);

  if (status?.available === false) {
    return <CardShell className="mt-2 p-5"><Text as="h3" variant="heading-md">{labels.unavailable}</Text><Text as="p" tone="secondary" className="mt-1">{labels.installBefore}<code className="rounded bg-surface-muted px-1 py-0.5">xcode-select --install</code>{labels.installAfter}</Text></CardShell>;
  }

  const active = Boolean(status?.isRepo);
  const checkpoint = async () => {
    await onCheckpoint?.(checkpointMessage || 'Checkpoint');
    setCheckpointMessage('');
    setCheckpointOpen(false);
  };
  const createBranch = async () => {
    const name = branchName.trim();
    if (!name) return;
    await onCreateBranch?.(name);
    setBranchName('');
  };

  return (
    <div className="flex flex-col gap-4 py-2">
      <CardShell className="p-5">
        <div className="mb-4">
          <Text as="h3" variant="heading-md" className="flex items-center gap-2"><GitBranch className="h-4 w-4 text-interactive-primary" aria-hidden="true" />{labels.title}</Text>
          <Text as="p" tone="secondary" className="mt-1">{labels.description}</Text>
        </div>
        {!active ? (
          <Button onClick={onEnable} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Power className="h-4 w-4" aria-hidden="true" />}{labels.enable}</Button>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success"><GitCommit className="h-3 w-3" aria-hidden="true" />{status?.commitCount || 0} {labels.versions}</Badge>
              {Boolean(status?.ahead) && <Badge variant="warning">{status?.branch} · +{status?.ahead} {labels.versions}</Badge>}
              {status?.dirty && <Badge variant="warning">{labels.uncommitted}</Badge>}
              {status?.remote && <Badge><Cloud className="h-3 w-3" aria-hidden="true" />origin</Badge>}
              {status?.lastCommit && <Text variant="caption-md" tone="secondary">{labels.last}: {status.lastCommit.message} ({status.lastCommit.relative})</Text>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border p-3">
                <span><Text as="span" variant="label-md">{labels.autoCommit}</Text><Text as="span" variant="caption-md" tone="secondary" className="mt-1 block">{labels.autoCommitDescription}</Text></span>
                <Switch checked={Boolean(status?.autoCommit)} onCheckedChange={(value) => onSettingsChange?.({ autoCommit: value })} />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border p-3">
                <span><Text as="span" variant="label-md">{labels.autoPush}</Text><Text as="span" variant="caption-md" tone="secondary" className="mt-1 block">{labels.autoPushDescription}</Text></span>
                <Switch checked={Boolean(status?.autoPush)} disabled={!status?.remote} onCheckedChange={(value) => onSettingsChange?.({ autoPush: value })} />
              </label>
            </div>
            <div>
              <Label htmlFor="git-remote">{labels.remote}</Label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <Input id="git-remote" value={remote} onChange={(event) => setRemote(event.target.value)} placeholder={labels.remotePlaceholder} className="min-w-64 flex-1" />
                <Button variant="outline" onClick={() => onSaveRemote?.(remote)}>{labels.save}</Button>
                <Button onClick={() => setCheckpointOpen(true)} disabled={busy || (!status?.ahead && !status?.dirty)}><GitMerge className="h-4 w-4" aria-hidden="true" />{labels.checkpoint}</Button>
                <Button variant="outline" onClick={onPush} disabled={busy || !status?.remote}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UploadCloud className="h-4 w-4" aria-hidden="true" />}Push</Button>
                <ConfirmButton variant="outline" title={labels.pull} description={labels.confirmPull} cancelLabel={labels.cancel} confirmLabel={labels.pull} closeLabel={labels.close} onConfirm={() => onPull?.()}><DownloadCloud className="h-4 w-4" aria-hidden="true" />{labels.pull}</ConfirmButton>
              </div>
              <Text as="p" variant="caption-md" tone="secondary" className="mt-2">{labels.authHint}</Text>
            </div>
          </div>
        )}
      </CardShell>

      {active && <CardShell className="p-5"><Text as="h3" variant="heading-md" className="mb-3 flex items-center gap-2"><History className="h-4 w-4" aria-hidden="true" />{labels.history}</Text>{history.length === 0 ? <Text tone="secondary">{labels.noCommits}</Text> : <ul className="divide-y divide-border">{history.map((item) => <li key={item.hash} className="flex items-center gap-3 py-2"><Text as="code" variant="caption-md" className="shrink-0 text-interactive-primary">{item.hash}</Text><Text className="min-w-0 flex-1 truncate">{item.message}</Text><Text variant="caption-md" tone="secondary" className="shrink-0">{formatDate(item.iso)}</Text><ConfirmButton size="sm" variant="outline" title={labels.restoreTitle} description={labels.restoreDescription} cancelLabel={labels.cancel} confirmLabel={labels.restore} closeLabel={labels.close} onConfirm={() => onRestore?.(item.hash)}><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />{labels.restore}</ConfirmButton></li>)}</ul>}</CardShell>}

      {active && <CardShell className="p-5"><Text as="h3" variant="heading-md" className="mb-3 flex items-center gap-2"><GitBranch className="h-4 w-4" aria-hidden="true" />{labels.branches}</Text><ul className="divide-y divide-border">{branches.map((branch) => { const current = branch === status?.branch; return <li key={branch} className="flex items-center gap-2 py-2"><Text as="code" className="min-w-0 flex-1 truncate">{branch}{current ? labels.currentSuffix : ''}</Text>{current ? <Check className="h-4 w-4 text-interactive-primary" aria-label={labels.currentSuffix} /> : <ConfirmButton size="sm" variant="outline" title={labels.switchBranch} description={interpolate(status?.ahead ? labels.switchDiscardConfirm : labels.switchConfirm, { count: status?.ahead || 0, name: branch })} cancelLabel={labels.cancel} confirmLabel={labels.switchBranch} closeLabel={labels.close} onConfirm={() => onSwitchBranch?.(branch, Boolean(status?.ahead))}>{labels.switchBranch}</ConfirmButton>}</li>; })}</ul><div className="mt-3 flex gap-2"><Input value={branchName} onChange={(event) => setBranchName(event.target.value)} placeholder={labels.branchName} onKeyDown={(event) => { if (event.key === 'Enter') createBranch(); }} /><Button variant="outline" onClick={createBranch}><Plus className="h-4 w-4" aria-hidden="true" />{labels.createBranch}</Button></div></CardShell>}

      <Dialog open={checkpointOpen} onOpenChange={setCheckpointOpen} title={labels.checkpointTitle} closeLabel={labels.close} footer={<><Button variant="outline" onClick={() => setCheckpointOpen(false)}>{labels.cancel}</Button><Button onClick={checkpoint} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <GitMerge className="h-4 w-4" aria-hidden="true" />}{labels.save}</Button></>}><Label htmlFor="checkpoint-message">{labels.checkpointMessage}</Label><Input id="checkpoint-message" value={checkpointMessage} onChange={(event) => setCheckpointMessage(event.target.value)} autoFocus onKeyDown={(event) => { if (event.key === 'Enter') checkpoint(); }} /></Dialog>
    </div>
  );
}
