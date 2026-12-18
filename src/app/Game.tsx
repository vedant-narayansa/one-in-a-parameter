'use client';

import { useEffect, useRef } from 'react';
import { mount } from '../lib/game';
export default function Game({
  judge = false
}: {
  judge?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => mount(root.current!, judge), [judge]);
  return <div className="min-h-screen antialiased" ref={root} />;
}
