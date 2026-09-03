import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../App.jsx';
import { OnboardingScreen } from '../design-system/screens/OnboardingScreen';
import { SelectTemplateScreen } from '../design-system/screens/SelectTemplateScreen';
import { HubScreen } from '../design-system/screens/HubScreen';
import { Zap, Shuffle, PackageSearch, Download, Upload } from '../design-system/foundations/icons';
import ConfirmButton from './ConfirmButton.jsx';
import ConflictsPanel from './ConflictsPanel.jsx';
import GitPanel from './GitPanel.jsx';
import ProgressBar from './ProgressBar.jsx';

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

function ConflictActions() {
  const { t, api, call, mismatches } = useApp();

  return (
    <div className="flex flex-col gap-2 py-2">
      {mismatches.length > 0 && (
        <div className="flex justify-end gap-2">
          <ConfirmButton
            variant="outline"
            onConfirm={() => call(() => api.runCommand({ comm: 'downloadAll' }))}
            confirmLabel={t.DownloadAll}
          >
            <Download className="h-4 w-4" /> {t.DownloadAll}
          </ConfirmButton>
          <ConfirmButton
            variant="outline"
            onConfirm={() => call(() => api.runCommand({ comm: 'uploadAll' }))}
            confirmLabel={t.UploadAll}
          >
            <Upload className="h-4 w-4" /> {t.UploadAll}
          </ConfirmButton>
        </div>
      )}
      <ConflictsPanel />
    </div>
  );
}

export function HubAppScreen() {
  const {
    t, shops, currentShop, currentTemplate, mismatches, log, progress,
    api, call, setMismatches, setLog, setGit, navigate,
  } = useApp();
  const openShop = useShopNavigation();
  const [fileTree, setFileTree] = useState([]);

  const loadWorkspace = useCallback(async () => {
    const [nextMismatches, nextLog, nextTree] = await Promise.all([
      api.getMismatches(),
      api.getLog(0),
      api.getFileTree().catch(() => []),
    ]);
    setMismatches(nextMismatches);
    setLog(nextLog.slice().reverse());
    setFileTree(nextTree);
    try { setGit(await api.git.status()); } catch { /* Git is optional. */ }
  }, [api, setGit, setLog, setMismatches]);

  useEffect(() => {
    loadWorkspace();
  }, [currentTemplate?.Id, loadWorkspace]);

  const refresh = async () => {
    await call(() => api.runCommand({ comm: 'refr' }));
    setFileTree(await api.getFileTree().catch(() => []));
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
        id: 'ID',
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
      progressSlot={<ProgressBar progress={progress} />}
      conflictsSlot={<ConflictActions />}
      gitSlot={<GitPanel />}
      onSelectShop={openShop}
      onAddShop={() => navigate('shopForm', { editing: null })}
      onOpenFolder={() => api.openFolder()}
      onOpenShop={() => api.openShop()}
      onRefresh={refresh}
    />
  );
}
