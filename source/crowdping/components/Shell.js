'use client';
import { useEffect } from 'react';
// Keeps the three rooms on the phone, so they open at a farmhouse with no signal.
export default function Shell() { useEffect(() => { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {}); }, []); return null; }
