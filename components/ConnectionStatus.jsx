'use client';
import { useEffect, useRef, useState } from 'react';
import { health, REQUIRED_API_SCHEMA as REQUIRED } from '../lib/api';
import Icon from './Icon';
import { createQuietRefresh } from '../lib/quiet-refresh.mjs';

/** Low-frequency diagnostics only; never reload the dashboard automatically. */
export default function ConnectionStatus({ compact = false }) {
  const [state, setState] = useState({ ok: true, checked: false, status: 0, attempt: 0 });
  const checker = useRef(null);
  const check = () => checker.current?.refresh();

  useEffect(() => {
    const controller = createQuietRefresh({
      task: health,
      onResult: r => setState(s => ({ ok: r.ok, outdated: !!r.outdated, databaseUnavailable: !!r.databaseUnavailable,
        schema: r.schema, checked: true, status: r.status || 0, attempt: s.attempt + (r.ok ? 0 : 1) })),
      isVisible: () => document.visibilityState !== 'hidden', isOnline: () => navigator.onLine !== false
    });
    checker.current = controller; void controller.refresh();
    return () => { controller.stop(); checker.current=null; };
  }, []);

  useEffect(() => {
    const off = () => setState(s => ({ ...s, ok: false, attempt: s.attempt + 1 }));
    const on = () => setState(s => s.databaseUnavailable ? s : ({ ...s, ok: true }));
    window.addEventListener('emavanta:api-offline', off);
    window.addEventListener('emavanta:api-online', on);
    return () => { window.removeEventListener('emavanta:api-offline', off); window.removeEventListener('emavanta:api-online', on); };
  }, []);

  if (state.ok) return compact
    ? <span className="conn-pill ok" title="API connected"><i /> Connected</span>
    : null;

  if (state.outdated) return <div className="conn-banner" role="alert">
    <div className="conn-icon"><Icon name="bolt" size={17} /></div>
    <div className="conn-body">
      <b>The API is running, but it is older than this dashboard</b>
      <span>Running schema <code>{state.schema ?? 0}</code>, this dashboard needs <code>{REQUIRED}</code> — so a few newest actions still point at routes the old process does not have.</span>
      <div className="conn-steps">
        <span>Reload the page. If the problem continues, contact support.</span>
      </div>
    </div>
    <div className="conn-actions"><button className="btn sm" onClick={check}><Icon name="refresh" size={14} /> Re-check</button></div>
  </div>;

  return <div className="conn-banner" role="alert">
    <div className="conn-icon"><Icon name="bolt" size={17} /></div>
    <div className="conn-body">
      <b>{state.databaseUnavailable ? 'Database connection temporarily unavailable' : 'The service is temporarily unavailable'}</b>
      <span>{state.databaseUnavailable ? 'The API is running, but its database connection is unavailable.' : 'The service could not be reached, so data can’t load.'}
        {state.status ? ` (proxy replied ${state.status})` : ''} Automatic re-check every 10 minutes{state.attempt ? ` · attempt ${state.attempt}` : ''}.</span>
      <div className="conn-steps">
        <span>Try again. If the problem continues, contact support.</span>
      </div>
    </div>
    <div className="conn-actions">
      <button className="btn sm" onClick={check}><Icon name="refresh" size={14} /> Retry now</button>
      <a className="btn ghost sm" href="/status">Diagnostics</a>
    </div>
  </div>;
}
