import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../App.jsx';
import { OnboardingScreen } from '../design-system/screens/OnboardingScreen';
import { SelectTemplateScreen } from '../design-system/screens/SelectTemplateScreen';
import { HubScreen } from '../design-system/screens/HubScreen';
import {
  LoadingScreen, ShopExportScreen, ShopImportScreen, ShopLoginScreen,
  TemplateUnlockScreen, WelcomeScreen,
} from '../design-system/screens/UtilityScreens';
import { AppSidebarActions } from '../design-system/organisms/AppSidebarActions';
import { ConflictPanel } from '../design-system/organisms/ConflictPanel';
import { GitPanel } from '../design-system/organisms/GitPanel';
import { ProgressBar } from '../design-system/molecules/ProgressBar';
import { Zap, Shuffle, PackageSearch } from '../design-system/foundations/icons';
import { fmt } from '../api.js';

function useShopNavigation() {
  const {
    currentShop, currentTemplate, navigate, api, call,
    refreshShops, setCurrentTemplate,
  } = useApp();

  return useCallback(async (shop) => {
    if (currentShop?.Id === shop.Id) {
      navigate(currentTemplate ? 'sync' : 'templates');
      return;
    }

    if (shop.SavePassword) {
      try {
        await call(() => api.signInSaved(shop.Id), { errorToast: false });
        await refreshShops();
        setCurrentTemplate(null);
        navigate('templates');
        return;
      } catch {
        // A stale saved password falls through to the re-authentication form.
      }
    }

    navigate('shopForm', { editing: shop });
  }, [api, call, currentShop, currentTemplate, navigate, refreshShops, setCurrentTemplate]);
}

function useSidebar() {
  const { t, shops, currentShop, languages, language, changeLanguage, api, call, navigate } = useApp();
  const openShop = useShopNavigation();
  const disconnect = async () => {
    await call(() => api.logout());
    navigate('welcome');
  };
  return {
    shops,
    currentShopId: currentShop?.Id,
    sidebarLabels: {
      shops: t.Shops,
      addShop: t.ShopAdd,
      collapseSidebar: t.CollapseSidebar,
      resizeSidebar: t.ResizeSidebar,
      emptyShops: t.NoShopsAddFirst,
    },
    sidebarStorageKey: 'liquidflow.sidebar.width',
    onSelectShop: openShop,
    onAddShop: () => navigate('shopForm', { editing: null }),
    sidebarFooter: (
      <AppSidebarActions
        languages={languages}
        language={language}
        languageLabel={t.Language}
        importLabel={t.ShareImport}
        exportLabel={t.ShareExport}
        disconnectLabel={t.Disconnect}
        canExport={shops.length > 0}
        connected={Boolean(currentShop)}
        onLanguageChange={changeLanguage}
        onImport={() => navigate('shopImport')}
        onExport={() => navigate('shopExport')}
        onDisconnect={disconnect}
      />
    ),
  };
}

export function LoadingAppScreen() {
  const { t } = useApp();
  return <LoadingScreen label={t.Loading || 'Ładowanie…'} />;
}

export function WelcomeAppScreen() {
  const { t, shops, navigate } = useApp();
  const sidebar = useSidebar();
  return <WelcomeScreen {...sidebar} title={t.AppName || 'Liquid Flow'} description={shops.length ? t.WelcomePickShop : t.WelcomeAddFirst} actionLabel={t.ShopAdd} onAction={() => navigate('shopForm', { editing: null })} />;
}

export function ShopLoginAppScreen({ shop }) {
  const { t, api, call, refreshShops, navigate, setCurrentTemplate } = useApp();
  const sidebar = useSidebar();
  const submit = async ({ url, password, savePassword }) => {
    await call(() => api.signInShop({ Name: shop.Name, Url: url, Password: password, SavePassword: savePassword }));
    await refreshShops();
    setCurrentTemplate(null);
    navigate('templates');
  };
  const remove = async () => {
    await call(() => api.removeShop(shop.Id));
    await refreshShops();
    navigate('welcome');
  };
  return <ShopLoginScreen {...sidebar} shop={shop} labels={{ title: shop.Name, description: t.ShopFormEditDesc, url: t.Url, password: t.Password, savePassword: t.SavePassword, submit: t.SignIn, cancel: t.Cancel, remove: t.Delete, confirmRemove: t.RemoveShopTitle, close: t.Close || t.Cancel }} onSubmit={submit} onCancel={() => navigate('welcome')} onRemove={remove} />;
}

export function TemplateUnlockAppScreen({ template }) {
  const { t, api, call, navigate, setCurrentTemplate } = useApp();
  const sidebar = useSidebar();
  const submit = async ({ password, savePassword }) => {
    const result = await call(() => api.unlockTemplate({ tplId: template.Id, Password: password, SavePassword: savePassword }));
    setCurrentTemplate({ Id: result.Id, Name: result.Name });
    navigate('sync');
  };
  return <TemplateUnlockScreen {...sidebar} template={template} labels={{ title: t.TemplatePassword, password: t.Password, savePassword: t.SavePassword, submit: t.SignIn, cancel: t.Cancel }} onSubmit={submit} onCancel={() => navigate('templates')} />;
}

export function ShopExportAppScreen() {
  const { t, api, call, toast, navigate } = useApp();
  const sidebar = useSidebar();
  const exportShops = async ({ ids, passphrase }) => {
    const result = await call(() => api.exportShops({ ids, passphrase }));
    if (!result) return;
    const saved = await call(() => api.saveExportFile({ json: result.json, defaultName: 'liquidflow-shops.lfshops' }));
    if (saved && !saved.canceled) {
      toast.success(fmt(t.ShareExportedTo, { count: result.count, path: saved.path }));
      navigate('welcome');
    }
  };
  return <ShopExportScreen {...sidebar} labels={{ title: t.ShareExportTitle, description: t.ShareExportDesc, shops: t.Shops, selectAll: t.SelectAll, clearAll: t.ClearAll, passphrase: t.SharePassphraseOptional, hint: t.SharePassphraseHint, submit: t.ShareExport, cancel: t.Cancel }} onExport={exportShops} onCancel={() => navigate('welcome')} />;
}

export function ShopImportAppScreen() {
  const { t, api, call, toast, refreshShops, navigate } = useApp();
  const sidebar = useSidebar();
  const importShops = async (data) => {
    const result = await call(() => api.importShops(data));
    if (!result) return;
    await refreshShops();
    toast.success(fmt(t.ShareImportedResult, result));
    navigate('welcome');
  };
  return <ShopImportScreen {...sidebar} labels={{ title: t.ShareImportTitle, description: t.ShareImportDesc, file: t.ShareFilePath, choose: t.ChooseFile, passphrase: t.SharePassphraseOptional, load: t.LoadPreview, shops: t.Shops, encrypted: t.Encrypted, exists: t.ShareExistsBadge, skip: t.ShareActionSkip, update: t.ShareActionUpdate, rename: t.ShareActionRename, submit: t.ShareImport, cancel: t.Cancel }} onChooseFile={() => call(() => api.readImportFile())} onPreview={(data) => call(() => api.importPreview(data))} onImport={importShops} onCancel={() => navigate('welcome')} />;
}

export function OnboardingAppScreen() {
  const {
    t, version, call, api, refreshShops, navigate, setCurrentTemplate,
  } = useApp();
  const [busy, setBusy] = useState(false);

  const features = useMemo(() => [
    { icon: Zap, title: t.FeatureLoggingTitle, description: t.FeatureLoggingDesc },
    { icon: Shuffle, title: t.FeatureConflictTitle, description: t.FeatureConflictDesc },
    { icon: PackageSearch, title: t.FeatureAutomationTitle, description: t.FeatureAutomationDesc },
  ], [t]);

  const submit = async ({ name, url, password, savePassword }) => {
    setBusy(true);
    try {
      await call(() => api.signInShop({
        Name: name,
        Url: url,
        Password: password,
        SavePassword: savePassword,
      }));
      await refreshShops();
      setCurrentTemplate(null);
      navigate('templates');
    } catch {
      // `call` already presented the error to the user.
    } finally {
      setBusy(false);
    }
  };

  return (
    <OnboardingScreen
      appName={t.AppName || 'Liquid Flow'}
      version={version}
      tagline={t.AppTagline}
      features={features}
      previewSrc="dashboard-preview.png"
      labels={{
        title: t.ShopAdd,
        shopName: t.ShopName,
        url: t.Url,
        password: t.Password,
        savePassword: t.SavePassword,
        submit: t.OnboardAddAndSignIn,
        or: t.OrSeparator,
        import: t.OnboardImportConfig,
      }}
      busy={busy}
      onSubmit={submit}
      onImport={() => navigate('shopImport')}
    />
  );
}

export function SelectTemplateAppScreen() {
  const {
    t, shops, currentShop, api, call, navigate, setCurrentTemplate,
  } = useApp();
  const openShop = useShopNavigation();
  const sidebar = useSidebar();
  const [templates, setTemplates] = useState(null);
  const [selectingId, setSelectingId] = useState(null);

  useEffect(() => {
    let active = true;
    setTemplates(null);
    call(() => api.listTemplates())
      .then((items) => { if (active) setTemplates(items); })
      .catch(() => { if (active) setTemplates([]); });
    return () => { active = false; };
  }, [api, call, currentShop?.Id]);

  const selectTemplate = async (template) => {
    setSelectingId(template.Id);
    try {
      const result = await call(() => api.selectTemplate(template.Id));
      if (result.Locked) {
        navigate('unlock', { template: result });
      } else {
        setCurrentTemplate({ Id: result.Id, Name: result.Name });
        navigate('sync');
      }
    } catch {
      // `call` already presented the error to the user.
    } finally {
      setSelectingId(null);
    }
  };

  return (
    <SelectTemplateScreen
      shops={shops}
      currentShopId={currentShop?.Id}
      templates={templates || []}
      selectingId={selectingId}
      labels={{
        shops: t.Shops,
        addShop: t.ShopAdd,
        heading: t.SelectTemplateHeading,
        collapseSidebar: t.CollapseSidebar,
        expandSidebar: t.ExpandSidebar,
        resizeSidebar: t.ResizeSidebar,
        emptyShops: t.NoShopsAddFirst,
        emptyTemplates: templates === null ? t.Loading : t.NoTemplatesInShop,
      }}
      sidebarStorageKey="liquidflow.sidebar.width"
      sidebarFooter={sidebar.sidebarFooter}
      onSelectShop={openShop}
      onAddShop={() => navigate('shopForm', { editing: null })}
      onSelectTemplate={selectTemplate}
    />
  );
}

function timeOf(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function toneOf(color) {
  const normalized = String(color || '').toLowerCase();
  if (normalized === '#2a2') return 'success';
  if (normalized === '#f00') return 'error';
  if (normalized === '#82bbff') return 'info';
  return 'neutral';
}

export function HubAppScreen() {
  const {
    t, shops, currentShop, currentTemplate, mismatches, log, git, progress,
    api, call, setMismatches, setLog, setGit, navigate,
  } = useApp();
  const openShop = useShopNavigation();
  const sidebar = useSidebar();
  const [fileTree, setFileTree] = useState([]);
  const [gitHistory, setGitHistory] = useState([]);
  const [gitBranches, setGitBranches] = useState([]);
  const [gitBusy, setGitBusy] = useState(false);

  const loadGit = useCallback(async () => {
    try {
      const status = await api.git.status();
      setGit(status);
      if (status?.isRepo) {
        const [history, branches] = await Promise.all([api.git.history(50), api.git.listBranches()]);
        setGitHistory(history);
        setGitBranches(branches);
      } else {
        setGitHistory([]);
        setGitBranches([]);
      }
    } catch {
      setGit(null);
      setGitHistory([]);
      setGitBranches([]);
    }
  }, [api, setGit]);

  const loadWorkspace = useCallback(async () => {
    const [nextMismatches, nextLog, nextTree] = await Promise.all([
      api.getMismatches(),
      api.getLog(0),
      api.getFileTree().catch(() => []),
    ]);
    setMismatches(nextMismatches);
    setLog(nextLog.slice().reverse());
    setFileTree(nextTree);
    await loadGit();
  }, [api, loadGit, setLog, setMismatches]);

  useEffect(() => {
    loadWorkspace();
  }, [currentTemplate?.Id, loadWorkspace]);

  const refresh = async () => {
    await call(() => api.runCommand({ comm: 'refr' }));
    setFileTree(await api.getFileTree().catch(() => []));
  };

  const runGit = async (operation) => {
    setGitBusy(true);
    try {
      await call(operation);
      await loadGit();
    } finally {
      setGitBusy(false);
    }
  };

  const logEntries = useMemo(() => log.map((entry) => ({
    id: entry.Id,
    time: timeOf(entry.TS),
    message: entry.Text,
    tone: toneOf(entry.Color),
    muted: Boolean(entry.historic),
  })), [log]);

  return (
    <HubScreen
      shops={shops}
      currentShopId={currentShop?.Id}
      templateName={currentTemplate?.Name || ''}
      templateId={currentTemplate?.Id || ''}
      shopName={currentShop?.Name || ''}
      shopUrl={currentShop?.Url || ''}
      conflictCount={mismatches.length}
      fileTree={fileTree}
      logEntries={logEntries}
      labels={{
        shops: t.Shops,
        addShop: t.ShopAdd,
        collapseSidebar: t.CollapseSidebar,
        expandSidebar: t.ExpandSidebar,
        resizeSidebar: t.ResizeSidebar,
        emptyShops: t.NoShopsAddFirst,
        id: t.IdLabel,
        ok: t.NoConflicts,
        openFolder: t.OpenLocalFolder,
        openShop: t.OpenShop,
        refresh: t.Refresh,
        files: t.Files,
        tabActivity: t.Activity,
        tabConflicts: t.FileConflicts,
        tabGit: t.GitBackup,
        emptyLog: t.NoEntries,
        placeholder: t.Empty,
      }}
      sidebarStorageKey="liquidflow.sidebar.width"
      sidebarFooter={sidebar.sidebarFooter}
      progressSlot={progress && progress.phase !== 'ready' ? (
        <ProgressBar
          label={progress.phase === 'download' ? t.DownloadingFiles : t.CheckingMismatch}
          done={progress.phase === 'download' && progress.state === 'progress' ? progress.done : undefined}
          total={progress.phase === 'download' && progress.state === 'progress' ? progress.total : undefined}
        />
      ) : undefined}
      conflictsSlot={<ConflictPanel mismatches={mismatches} labels={{ empty: t.AllSyncedNoConflicts, mismatch: t.FileMismatch, remoteMissing: t.FileRemoteMissing, localMissing: t.FileLocalMissing, preview: t.ActionPreviewShort, download: t.ActionDownloadShort, upload: t.ActionUploadShort, delete: t.Delete, downloadAll: t.DownloadAll, uploadAll: t.UploadAll, confirmTitle: t.Confirm, cancel: t.Cancel, close: t.Close, diffBinary: t.DiffBinary, diffTooLarge: t.DiffTooLarge, diffNoChanges: t.DiffNoChanges, diffSummary: t.DiffSummary, diffFold: t.DiffFold }} onPreview={(item) => call(() => api.previewConflict({ file: item.File, type: item.Type }))} onCommand={(command) => call(() => api.runCommand(command))} />}
      gitSlot={<GitPanel status={git} history={gitHistory} branches={gitBranches} busy={gitBusy} labels={{ unavailable: t.GitUnavailable, installBefore: t.GitInstallHintPre, installAfter: t.GitInstallHintPost, title: t.VersioningBackups, description: t.VersioningDesc, enable: t.EnableVersioning, versions: t.Versions, uncommitted: t.UncommittedChanges, last: t.LastLabel, autoCommit: t.AutoCommit, autoCommitDescription: t.AutoCommitDesc, autoPush: t.AutoPush, autoPushDescription: t.AutoPushDesc, remote: t.RemoteRepoOrigin, remotePlaceholder: t.GitRemotePlaceholder, save: t.Save, checkpoint: t.GitCheckpoint, pull: t.GitPull, confirmPull: t.ConfirmPull, authHint: t.AuthHint, checkpointTitle: t.GitCheckpointTitle, checkpointMessage: t.GitCheckpointMessageField, cancel: t.Cancel, close: t.Close, history: t.VersionHistory, noCommits: t.NoCommits, restoreTitle: t.RestoreVersionQ, restoreDescription: t.RestoreVersionDesc, restore: t.Restore, branches: t.GitBranches, currentSuffix: t.GitCurrentSuffix, switchBranch: t.GitBranchSwitch, switchConfirm: t.ConfirmSwitchBranch, switchDiscardConfirm: t.GitSwitchDiscardConfirm, branchName: t.GitBranchNameField, createBranch: t.GitBranchCreate }} onEnable={() => runGit(() => api.git.enable())} onSettingsChange={(patch) => runGit(() => api.git.settings(patch))} onSaveRemote={(remote) => runGit(() => api.git.setRemote(remote))} onCheckpoint={(message) => runGit(() => api.git.checkpoint({ message }))} onPush={() => runGit(() => api.git.push())} onPull={() => runGit(() => api.git.pull())} onRestore={(hash) => runGit(() => api.git.restore(hash))} onCreateBranch={(name) => runGit(() => api.git.createBranch(name))} onSwitchBranch={(name, discard) => runGit(() => api.git.switchBranch(name, { discard }))} />}
      onSelectShop={openShop}
      onAddShop={() => navigate('shopForm', { editing: null })}
      onOpenFolder={() => api.openFolder()}
      onOpenShop={() => api.openShop()}
      onRefresh={refresh}
    />
  );
}
