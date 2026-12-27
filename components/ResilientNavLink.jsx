'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { createNavigationRecovery, recoveryTarget } from '../lib/navigation-recovery.mjs';

export default function ResilientNavLink({ href, onClick, children, ...props }) {
  const path = usePathname(), recovery = useRef(null);
  useEffect(() => {
    const controller = createNavigationRecovery({
      getCurrent: () => window.location.pathname + window.location.search,
      isOnline: () => navigator.onLine !== false,
      navigate: target => window.location.assign(target)
    });
    recovery.current = controller;
    return () => { controller.clear(); recovery.current=null; };
  }, [path]);
  return <Link {...props} href={href} prefetch={false} onClick={event=>{
    onClick?.(event);
    if (event.defaultPrevented) return;
    const target=recoveryTarget({href:String(href), current:window.location.href, origin:window.location.origin,
      button:event.button, modified:event.metaKey||event.ctrlKey||event.shiftKey||event.altKey, target:props.target});
    if(target){window.dispatchEvent(new CustomEvent('emavanta:navigation-start',{detail:{href:target,label:props['aria-label']||event.currentTarget.textContent||'workspace'}}));recovery.current?.begin(target);}
  }}>{children}</Link>;
}
