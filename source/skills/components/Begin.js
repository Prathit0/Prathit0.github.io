'use client';
import { useEffect, useState } from 'react';
import { plans } from '../lib/store';
import { base } from './Bits';
export default function Begin({ k }) { const [on, setOn] = useState(false); useEffect(() => setOn(!!plans()[k]), []); return <div className="dock"><a className="btn" href={`${base}/plan/#${k}`}>{on ? 'Open my plan' : 'Start this'}</a></div>; }
