import { useCallback, useMemo, useState } from 'react';
import { checkRequirement, resolveApi } from '../../api';
import { useCrudActions } from '../../hooks/use-crud-actions';
import { useLatest } from '../../hooks/use-latest';
import { useRecordLoader } from '../../hooks/use-record-loader';
import type {
  CrudAction,
  CrudApi,
  CrudId,
  CrudMode,
  CrudRecord,
  CrudSuccessEvent,
} from '../../types';

interface UseFormRequestStateOptions<TRecord extends CrudRecord> {
  mode: CrudMode;
  formMode?: boolean;
  resource?: string;
  id?: CrudId;
  api?: CrudApi<TRecord>;
  setMode: (mode: CrudMode) => void;
  onBack?: () => void;
  onSuccess?: (event: CrudSuccessEvent) => void;
  onError?: (error: unknown, action: CrudAction) => void;
}

/** API resolution, requirement checks, reads and writes for the form card. */
export function useFormRequestState<TRecord extends CrudRecord>({
  mode,
  formMode = false,
  resource,
  id,
  api,
  setMode,
  onBack,
  onSuccess,
  onError,
}: UseFormRequestStateOptions<TRecord>) {
  const resolvedApi = useMemo(() => resolveApi<TRecord>(api, resource), [api, resource]);
  const requirement = checkRequirement(mode, resolvedApi, resource, id);
  const blocked = requirement.missing.length > 0;
  const needsLoad = mode !== 'create';

  const [reloadVersion, setReloadVersion] = useState(0);
  const resolvedApiRef = useLatest(resolvedApi);
  const reload = useCallback(() => setReloadVersion((value) => value + 1), []);

  const { record, patchRecord, recordVersion, loadState, loadError } =
    useRecordLoader<TRecord>({
      enabled: needsLoad,
      blocked,
      id,
      resource,
      reloadVersion,
      apiRef: resolvedApiRef,
      onError,
    });

  const {
    actionError,
    submitLoading,
    deleteLoading,
    clearActionError,
    handleFinish,
    handleDelete,
  } = useCrudActions({
    mode,
    id,
    formMode,
    apiRef: resolvedApiRef,
    setMode,
    onBack,
    reload,
    // Keep the edited values on screen while the refetch is in flight; without
    // this the card falls back to the pre-save record for a frame.
    onSaved: (values) => patchRecord(values as Partial<TRecord>),
    onSuccess,
    onError,
  });

  const loading = loadState === 'loading';
  // The form stays mounted while a record loads (values disabled, fields kept),
  // so switching records never collapses the card into a skeleton.
  const showForm = !blocked;
  const available = showForm && !loading && !loadError;

  return {
    mode,
    resolvedApi,
    requirement,
    blocked,
    reloadVersion,
    reload,
    actionError,
    submitLoading,
    deleteLoading,
    clearActionError,
    handleFinish,
    handleDelete,
    record,
    recordVersion,
    loading,
    showForm,
    available,
    loadError,
  };
}
