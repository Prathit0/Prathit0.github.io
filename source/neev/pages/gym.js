import { useEffect } from 'react'
// The gym and the games are one room now.
export default function Moved() {
  useEffect(() => { location.replace(`${process.env.NEXT_PUBLIC_BASE}/play/`) }, [])
  return <p style={{ padding: 40 }}><a href={`${process.env.NEXT_PUBLIC_BASE}/play/`}>Open Play</a></p>
}
