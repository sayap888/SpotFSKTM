import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const icons = {
  pin: 'M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z M12 10m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  menu: 'M4 6h16M4 12h16M4 18h16', close: 'm6 6 12 12M18 6 6 18',
  arrow: 'M4 12h15m-6-6 6 6-6 6', back: 'm12 5-7 7 7 7m-7-7h15', chevron: 'm9 6 6 6-6 6',
  expand: 'M13 5h6v6m0-6-7 7M11 19H5v-6m0 6 7-7', bolt: 'm13 2-8 12h6l-1 8 9-12h-6l1-8Z',
  trophy: 'M8 21h8m-4-4v4M7 4h10v8a5 5 0 0 1-10 0V4Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4',
  medal: 'M12 9m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0m2 5-3 7 4-1 3 2 1-6m3-2 3 7-4-1',
  history: 'M3 12a9 9 0 1 1 2.6 6.4M3 5v7h7m2-5v5l3 2',
  settings: 'M9 3h6l1 3 3 1 2 4-2 2v3l-4 3-3-1-3 1-4-3v-3l-2-2 2-4 3-1 1-3Z M12 11m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  home: 'm3 10 9-7 9 7v10H3Zm6 10v-7h6v7',
  map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15',
  plus: 'M12 5v14M5 12h14', camera: 'M4 7h4l2-3h4l2 3h4v13H4ZM12 13m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  check: 'm5 12 4 4L19 6', lock: 'M6 10h12v11H6Zm2 0V7a4 4 0 0 1 8 0v3',
  spark: 'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z',
  bell: 'M5 16h14l-2-3V9a5 5 0 0 0-10 0v4Zm5 4h4', shield: 'm12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6Z m-3 9 2 2 4-4',
  clock: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0m9-6v6l4 2',
}
type IconName = keyof typeof icons
function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={icons[name]} /></svg>
}

const levels = ['Low', 'Moderate', 'Crowded'] as const
type Level = typeof levels[number]
const colors: Record<Level, string> = { Low: '#78E4B1', Moderate: '#FFD080', Crowded: '#FFA1A8' }
const occupancy: Record<Level, number> = { Low: 30, Moderate: 60, Crowded: 90 }
const zones = [
  { name: 'Foyer B', floor: '1st floor, Block B FCSIT', x: 98, y: 227, labelAbove: false, capacity: 30, bars: [23, 32, 49, 76, 100, 81, 64, 53, 35, 23] },
  { name: 'Student Lounge', floor: 'Ground floor, Block B FCSIT', x: 113, y: 208, labelAbove: true, capacity: 32, bars: [30, 48, 68, 80, 92, 100, 78, 59, 50, 38] },
  { name: 'Logtech Room', floor: '1st floor, Block A FCSIT', x: 164, y: 227, labelAbove: false, capacity: 24, bars: [10, 18, 31, 48, 66, 72, 78, 53, 38, 18] },
  { name: 'Foyer A', floor: 'Ground floor, Block A FCSIT', x: 206, y: 227, labelAbove: true, capacity: 24, bars: [22, 38, 55, 68, 59, 42, 39, 29, 18, 12] },
  { name: 'Embun Cafe', floor: 'Cafe seating, FCSIT campus', x: 228, y: 112, labelAbove: true, capacity: 28, bars: [18, 26, 57, 100, 88, 67, 58, 40, 31, 20] },
]
const defaultZone = zones.findIndex(zone => zone.name === 'Foyer A')
type Update = { zone: number; level: Level; time: number; note?: string }
const minutesAgo = (n: number) => Date.now() - n * 60_000
const initialSpots: Update[] = [
  { zone: 0, level: 'Moderate', time: minutesAgo(4) }, { zone: 1, level: 'Crowded', time: minutesAgo(7) },
  { zone: 2, level: 'Low', time: minutesAgo(9) }, { zone: 3, level: 'Low', time: minutesAgo(2) },
  { zone: 4, level: 'Moderate', time: minutesAgo(6) },
]
const initialHistory: Update[] = [
  { zone: 0, level: 'Moderate', time: minutesAgo(72) }, { zone: 3, level: 'Low', time: minutesAgo(1530) },
  { zone: 1, level: 'Crowded', time: minutesAgo(2850) }, { zone: 2, level: 'Low', time: minutesAgo(4430) },
]
const relative = (time: number) => {
  const mins = Math.max(0, Math.floor((Date.now() - time) / 60_000))
  return mins === 0 ? 'Just now' : mins < 60 ? `${mins} min${mins === 1 ? '' : 's'} ago` : mins < 1440 ? `${Math.floor(mins / 60)} hr ago` : `${Math.floor(mins / 1440)}d ago`
}
const routes = [
  { id: 'home', label: 'Home', icon: 'home' }, { id: 'map', label: 'FSKTM Map', icon: 'map' },
  { id: 'leaderboard', label: 'Leaderboard', icon: 'trophy' }, { id: 'badges', label: 'Badges', icon: 'medal' },
  { id: 'history', label: 'Your Update History', icon: 'history' }, { id: 'settings', label: 'Settings', icon: 'settings' },
] as const
type Page = typeof routes[number]['id']
const quick = [
  { ...routes[2], action: 'View Leaderboard', text: <>Leader<wbr />board</> },
  { ...routes[3], action: 'View Badges', text: 'Badges' },
  { ...routes[4], action: 'Your Update History', text: 'History' },
  { ...routes[5], action: 'Settings', text: 'Settings' },
]
const panel = 'rounded-[20px] border border-edge bg-panel'
const iconButton = 'grid size-11 shrink-0 place-items-center rounded-[14px] border border-edge bg-panel text-lavender transition-colors hover:bg-[#30283e]'
const primary = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-[15px] bg-lavender px-4 py-3 text-[15px] font-extrabold text-[#251640] transition-colors hover:bg-[#dbceff] disabled:cursor-not-allowed disabled:bg-[#393143] disabled:text-[#ddd1ee]'

function Status({ level }: { level: Level }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-current/20 bg-black/15 px-2.5 py-1 text-xs font-bold" style={{ color: colors[level] }}><span className="size-1.5 rounded-full bg-current" />{level}</span>
}

function CampusMap({ spots, selected, onSelect, full = false }: { spots: Update[]; selected: number | null; onSelect: (n: number) => void; full?: boolean }) {
  return <div className={`relative isolate overflow-hidden bg-[#d0c5f4] ${full ? 'h-[clamp(315px,48dvh,470px)]' : 'aspect-[380/270]'}`}>
    <svg preserveAspectRatio="none" viewBox="0 0 310 380" className="absolute inset-0 size-full" aria-hidden="true">
      <path d="M53 25c3 36 0 81-6 108-7 32-22 61-22 91 0 66 51 102 114 109 48 6 92 4 146 0M148 131l-9 201m47-237 18 53c7 19 17 23 30 31 9 6 12 21 15 44 3 31 4 72 8 110" fill="none" stroke="#afa4d6" strokeWidth="9" strokeLinecap="round" />
      <path d="m60 149 39 32v14m34 23h57m-34 103v-72h38" fill="none" stroke="#624a9f" strokeWidth="5" />
      <g fill="#9582df">
        <path d="M141 190h-16v-11h-18v10H96v5c-26-1-47 18-47 43s20 42 46 42v-10h14v-13h-7v-9h14v12h10v-12h15Z" />
        <path d="M174 187h64v64h-7v4h-17v7h-14v-8h-19v-6h-7v-14l-10 10-11-9 9-11h12Z" />
        <path d="m228 88 19 13-6 8 10 8-16 24-8-6 4-6-7-5-6 8-12-10Z" />
        <path d="m65 130 25-7 4 11 5-2 3 9-11 3 2 7-13 4-2-5-5 2Zm35-3 8-3 4 10-8 3Z" />
      </g>
      <g fill="#402968">
        <path d="m118 112 95-79 26 31-95 79ZM50 155l7-13 20 16-9 14Z" />
        <path d="M99 276h10v-14h22v55l-32-7Zm70-11h81v44h-81z" />
      </g>
    </svg>
    <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-white/50 bg-[#ebe1fb] px-2.5 py-1 text-xs font-extrabold text-[#4c336e]">FSKTM CAMPUS</div>
    {zones.map((zone, i) => <button key={zone.name} type="button" aria-label={`${zone.name}, ${spots[i].level} crowd`} aria-pressed={selected === i} onClick={() => onSelect(i)} className={`group absolute flex min-h-11 min-w-11 -translate-x-1/2 items-center gap-0.5 rounded-xl focus-visible:z-10 focus-visible:outline-[#291646] ${zone.labelAbove ? 'mt-3 -translate-y-full flex-col-reverse justify-start' : '-mt-3 flex-col justify-start'} ${selected === i ? 'z-10' : ''}`} style={{ left: `${zone.x / 310 * 100}%`, top: `${zone.y / 380 * 100}%` }}>
      <span className={`grid size-6 shrink-0 place-items-center rounded-full border border-[#402968] text-[#262037] shadow-sm transition-transform group-hover:scale-110 ${selected === i ? 'ring-2 ring-white' : ''}`} style={{ background: colors[spots[i].level] }}><Icon name="pin" size={15} /></span>
      <span className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs leading-4 font-extrabold shadow-sm ${zone.name === 'Foyer B' ? '-translate-x-3' : ''} ${selected === i ? 'bg-[#402568] text-white' : 'bg-[#f6efff] text-[#321b51]'}`}>{zone.name}</span>
    </button>)}
  </div>
}

function Legend() {
  return <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-edge bg-panel px-2 py-3">{levels.map(level => <span key={level} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted"><span className="size-2 rounded-full" style={{ background: colors[level] }} />{level}</span>)}</div>
}

function SpotDetail({ spot, close, open }: { spot: Update; close: () => void; open: () => void }) {
  const zone = zones[spot.zone], percent = occupancy[spot.level]
  const peak = 9 + zone.bars.indexOf(Math.max(...zone.bars))
  return <section className="rounded-[22px] border border-[#8a71ca] bg-[#5b3fa8] p-4 text-white">
    <div className="flex items-start justify-between gap-2"><div><h2 className="text-xl font-extrabold">{zone.name}</h2><p className="text-sm text-[#f0e9ff]">{zone.floor}</p></div><button className={`${iconButton} !border-white/30 !bg-black/15 !text-white`} onClick={close} aria-label="Close spot details"><Icon name="close" size={18} /></button></div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><Status level={spot.level} /><span className="text-sm font-bold">{percent}% full</span></div>
    <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/30" role="progressbar" aria-label="Current occupancy" aria-valuenow={percent}><div className="h-full rounded-full" style={{ width: `${percent}%`, background: colors[spot.level] }} /></div>
    <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm"><b>~{zone.capacity - Math.round(zone.capacity * percent / 100)} seats available</b><span>{relative(spot.time) === 'Just now' ? 'Updated just now' : `Updated ${relative(spot.time)}`}</span></div>
    <div className="mt-4 rounded-xl bg-[#422c80] p-3"><p className="text-sm font-bold">Typical occupancy by hour</p><div className="mt-2 flex h-12 items-end gap-1.5" role="img" aria-label={`Historical occupancy from 9am to 6pm; peak at ${peak % 12 || 12}${peak >= 12 ? 'pm' : 'am'}`} >{zone.bars.map((bar, i) => <div key={i} className={`flex-1 rounded-t ${bar === Math.max(...zone.bars) ? 'bg-[#ffd080]' : 'bg-[#c9b8f5]'}`} style={{ height: `${bar}%` }} />)}</div><div className="mt-1 flex justify-between text-xs font-bold text-[#efebff]"><span>9am</span><span>12pm</span><span>3pm</span><span>6pm</span></div></div>
    <button className={`${primary} mt-4`} onClick={open}><Icon name="plus" size={19} />Update This Spot</button>
  </section>
}

function PageTitle({ title, subtitle, goBack }: { title: string; subtitle: string; goBack: () => void }) {
  return <div className="mb-5 flex items-center gap-3"><button className={iconButton} onClick={goBack} aria-label="Go back"><Icon name="back" size={20} /></button><div><h1 className="text-[25px] leading-tight font-extrabold tracking-tight">{title}</h1><p className="mt-1 text-sm text-muted">{subtitle}</p></div></div>
}

const students = [
  { name: 'Aina Rahman', initials: 'AR', points: 540, color: '#f3c3e6' }, { name: 'Marcus Lee', initials: 'ML', points: 480, color: '#b9d9ff' },
  { name: 'Nur Izzati', initials: 'NI', points: 420, color: '#bdebd3' }, { name: 'Daniel Tan', initials: 'DT', points: 355, color: '#ffdab2' },
  { name: 'Hannah Lim', initials: 'HL', points: 325, color: '#f7c8bf' }, { name: 'Arjun Nair', initials: 'AN', points: 275, color: '#cfdfaa' },
  { name: 'Siti Amira', initials: 'SA', points: 240, color: '#e1c3ff' }, { name: 'Jason Ong', initials: 'JO', points: 180, color: '#b2dbe9' },
]
const me = { name: 'Yee Wing', initials: 'YW', color: '#c9b8f5' }
function Avatar({ initials, color, big = false }: { initials: string; color: string; big?: boolean }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-extrabold text-[#302044] ${big ? 'size-14 text-lg' : 'size-10 text-sm'}`} style={{ background: color }}>{initials}</span>
}
function Leaderboard({ ranking }: { ranking: (typeof students[number] & { self?: boolean })[] }) {
  return <>
    <div className="mb-4 grid grid-cols-3 items-end gap-2">{[1, 0, 2].map(i => {
      const s = ranking[i]
      return <div key={s.name} className={`flex flex-col items-center gap-2 rounded-[18px] border px-2 text-center ${i === 0 ? 'border-[#9880d3] bg-[#5b3fa8] pt-4 pb-5' : 'border-edge bg-panel py-3'}`}><span className={`text-xs font-extrabold ${i === 0 ? 'text-[#ffe0a0]' : 'text-lavender'}`}>{['01 / 1ST','02 / 2ND','03 / 3RD'][i]}</span><Avatar {...s} /><div><p className="text-sm leading-tight font-bold">{s.name}</p><p className="mt-1 text-sm text-[#e4d8ff]">{s.points} pts</p></div></div>
    })}</div>
    <h2 className="mb-2 text-base font-extrabold">All rankings</h2>
    <ol className="space-y-2">{ranking.map((s, i) => <li key={s.name} className={`flex items-center gap-3 rounded-[15px] border px-3 py-2.5 ${s.self ? 'border-[#9e84db] bg-[#362854]' : 'border-edge bg-panel'}`}><span className="w-5 shrink-0 text-sm font-bold text-muted">{i + 1}</span><Avatar {...s} /><span className="min-w-0 flex-1 text-sm font-bold">{s.self ? 'You – Yee Wing' : s.name}</span><span className="shrink-0 text-sm font-extrabold text-lavender">{s.points} pts</span></li>)}</ol>
  </>
}

function Badges({ history, points }: { history: Update[]; points: number }) {
  const badges: { name: string; desc: string; icon: IconName; count: number; target: number }[] = [
    { name: 'First Check-In', desc: 'Submit your first update.', icon: 'pin', count: history.length, target: 1 },
    { name: 'Peak Hour Scout', desc: 'Report 3 crowded spots.', icon: 'bolt', count: history.filter(x => x.level === 'Crowded').length, target: 3 },
    { name: 'AI Verifier', desc: 'Verify 5 photo updates.', icon: 'spark', count: history.length, target: 5 },
    { name: 'Top Contributor', desc: 'Reach 400 contribution points.', icon: 'trophy', count: points, target: 400 },
  ]
  return <div className="grid grid-cols-2 gap-3">{badges.map(b => {
    const unlocked = b.count >= b.target
    return <article key={b.name} className={`flex flex-col rounded-[18px] border p-3.5 ${unlocked ? 'border-[#8269bd] bg-[#352650]' : 'border-edge bg-panel'}`}><span className={`mb-3 grid size-11 place-items-center rounded-xl ${unlocked ? 'bg-lavender text-[#382356]' : 'bg-[#312a3c] text-lavender'}`}><Icon name={b.icon} /></span><h2 className="text-sm font-extrabold">{b.name}</h2><p className="mt-1 mb-3 flex-1 text-sm text-muted">{b.desc}</p><div className="h-1.5 rounded-full bg-black/35" role="progressbar" aria-label={b.name} aria-valuenow={Math.min(b.count, b.target)} aria-valuemax={b.target}><div className="h-full rounded-full bg-lavender" style={{ width: `${Math.min(100, b.count / b.target * 100)}%` }} /></div><span className="mt-2 flex items-center gap-1 text-xs font-bold text-lavender"><Icon name={unlocked ? 'check' : 'lock'} size={13} />{unlocked ? 'Unlocked' : `Locked · ${b.count}/${b.target}`}</span></article>
  })}</div>
}

function History({ history }: { history: Update[] }) {
  return <ol className="space-y-3">{history.map((row, i) => <li key={`${row.time}-${i}`} className={`${panel} p-4`}><div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#302642] text-lavender"><Icon name="pin" size={18} /></span><div><h2 className="text-sm font-extrabold">{zones[row.zone].name}</h2><time className="text-sm text-muted" dateTime={new Date(row.time).toISOString()}>{relative(row.time)}</time></div></div><span className="shrink-0 text-sm font-extrabold text-lavender">+20 pts</span></div><div className="mt-3 flex flex-wrap items-center gap-2"><Status level={row.level} /><span className="flex items-center gap-1 rounded-full bg-[#312647] px-2.5 py-1 text-xs font-bold text-lavender"><Icon name="check" size={13} />AI verified</span></div>{row.note && <p className="mt-2 break-words text-sm text-muted">{row.note}</p>}</li>)}</ol>
}

function Settings({ points, count, prefs, toggle }: { points: number; count: number; prefs: boolean[]; toggle: (n: number) => void }) {
  const settings = [{ name: 'Push-prompt notifications', desc: 'Remind me to update a study spot.', icon: 'bell' }, { name: 'Privacy & face blurring', desc: 'Prefer blurring faces in photos.', icon: 'shield' }] as const
  return <><section className={`${panel} p-4`}><div className="flex items-center gap-3"><Avatar {...me} big /><div><h2 className="text-xl font-extrabold">{me.name}</h2><span className="mt-1 inline-block rounded-full bg-[#34274b] px-2 py-1 text-xs font-bold text-lavender">FCSIT Student</span></div></div><dl className="mt-4 grid grid-cols-2 gap-2">{[[points, 'Total points'], [count, 'Verified uploads']].map(([value,label]) => <div key={label} className="rounded-xl bg-[#2b233a] p-3"><dd className="text-xl font-extrabold text-lavender">{value}</dd><dt className="text-sm text-muted">{label}</dt></div>)}</dl></section><h2 className="mt-6 mb-2 font-extrabold">Preferences</h2><div className={`${panel} divide-y divide-edge`}>{settings.map((item, i) => <div key={item.name} className="flex items-center gap-3 p-3"><span className="text-lavender"><Icon name={item.icon} size={19} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{item.name}</p><p className="mt-0.5 text-sm text-muted">{item.desc}</p></div><button type="button" role="switch" aria-label={item.name} aria-checked={prefs[i]} onClick={() => toggle(i)} className="group grid min-h-11 w-12 shrink-0 place-items-center rounded-full"><span className={`relative h-6 w-11 rounded-full transition-colors ${prefs[i] ? 'bg-lavender' : 'bg-[#5a5265]'}`}><span className={`absolute top-1 left-1 size-4 rounded-full transition-transform ${prefs[i] ? 'translate-x-5 bg-[#2f204b]' : 'bg-white'}`} /></span></button></div>)}</div><p className="mt-3 text-sm text-muted">Demo preferences apply only to this session.</p></>
}

function SubmitDialog({ initialZone, initialLevel, onClose, onCommit }: { initialZone: number; initialLevel: Level; onClose: () => void; onCommit: (update: Update) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const objectUrl = useRef<string | null>(null)
  const timer = useRef<number | null>(null)
  const [zone, setZone] = useState(initialZone), [level, setLevel] = useState<Level>(initialLevel)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null)
  const [photoFailed, setPhotoFailed] = useState(false), [photoError, setPhotoError] = useState('')
  const [phase, setPhase] = useState<'form' | 'loading' | 'done'>('form')
  useEffect(() => {
    dialog.current?.showModal()
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    }
  }, [])
  useEffect(() => {
    if (phase !== 'form') dialog.current?.querySelector<HTMLElement>('[data-phase-focus]')?.focus()
  }, [phase])
  const selectPhoto = (file?: File) => {
    if (file && (!file.size || !(file.type.startsWith('image/') || (!file.type && /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name))))) {
      setPhotoError('Choose a non-empty image file.')
      return
    }
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = file ? URL.createObjectURL(file) : null
    setPhoto({ url: objectUrl.current ?? '/study-preview.jpg', name: file?.name ?? 'Sample study-area photo' })
    setPhotoFailed(false)
    setPhotoError('')
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!photo || phase !== 'form') return
    setPhase('loading')
    timer.current = window.setTimeout(() => { onCommit({ zone, level, time: Date.now(), note: note.trim() }); setPhase('done') }, 2000)
  }
  const detected = Math.round(zones[zone].capacity * occupancy[level] / 100)
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose() }} aria-labelledby="submit-title" className="fixed inset-x-0 top-auto bottom-[max(12px,env(safe-area-inset-bottom))] mx-auto max-h-[calc(100dvh-32px)] w-[calc(100%-28px)] max-w-[412px] overflow-y-auto rounded-[24px] border border-[#5c4977] bg-panel p-5 text-ink shadow-2xl backdrop:bg-black/75 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2">
    <div className="mb-4 flex items-center justify-between gap-2"><div><p className="text-xs font-extrabold tracking-widest text-lavender uppercase">Campus check-in</p><h2 id="submit-title" className="text-[26px] font-extrabold">Submit Update</h2></div><button type="button" className={iconButton} aria-label="Close update form" onClick={onClose}><Icon name="close" size={18} /></button></div>
    {phase === 'form' ? <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-bold">Study zone<select autoFocus value={zone} onChange={e => setZone(Number(e.target.value))} className="mt-2 block min-h-11 w-full rounded-xl border border-edge bg-base px-3 text-sm">{zones.map((z,i) => <option value={i} key={z.name}>{z.name}</option>)}</select></label>
      <fieldset><legend className="text-sm font-bold">Crowd status</legend><div className="mt-2 grid grid-cols-3 gap-2">{levels.map(l => <label key={l} className={`flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl border text-sm font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${l === level ? 'border-lavender bg-[#382951]' : 'border-edge bg-base'}`}><input className="sr-only" type="radio" name="level" checked={l === level} onChange={() => setLevel(l)} /><span className="size-1.5 rounded-full" style={{ background: colors[l] }} />{l}</label>)}</div></fieldset>
      <label className="block text-sm font-bold">Note <span className="font-normal text-muted">(optional)</span><input value={note} onChange={e => setNote(e.target.value)} placeholder="Anything others should know?" maxLength={120} className="mt-2 block min-h-11 w-full rounded-xl border border-edge bg-base px-3 text-sm placeholder:text-muted" /></label>
      <div>
        <p className="mb-2 text-sm font-bold">Study-area photo</p>
        {photo && <figure className="mb-2 overflow-hidden rounded-xl bg-[#34274b]">
          {photoFailed ? <p className="px-3 pt-3 text-sm text-lavender">Preview unavailable. You can still use this photo for the demo.</p> : <img key={photo.url} src={photo.url} alt="Selected study-area photo preview" onError={() => setPhotoFailed(true)} className="h-32 w-full object-contain" />}
          <figcaption className="flex items-center gap-2 px-3 py-2 text-sm text-lavender" role="status"><Icon name="check" size={16} /><span className="min-w-0 break-all">{photo.name}</span></figcaption>
        </figure>}
        <input ref={photoInput} type="file" accept="image/*" hidden onChange={event => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) selectPhoto(file)
        }} />
        <button type="button" onClick={() => photoInput.current?.click()} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#a088ce] bg-[#2d233d] px-2 text-sm font-bold text-lavender hover:bg-[#3b2c51]"><Icon name="camera" size={18} />{photo ? 'Choose a different photo' : 'Choose photo from device'}</button>
        {photoError && <p role="alert" className="mt-2 text-sm text-[#ffa1a8]">{photoError}</p>}
        {!photo && <button type="button" onClick={() => selectPhoto()} className="min-h-11 rounded-xl px-2 text-sm font-bold text-lavender hover:bg-[#312647]">Use sample photo instead</button>}
      </div>
      <p className="text-sm text-muted">Your photo stays on this device. Verification is simulated.</p><button className={primary} disabled={!photo}><Icon name="spark" size={18} />Analyze &amp; Submit</button>
    </form> : phase === 'loading' ? <div role="status" tabIndex={-1} data-phase-focus className="flex min-h-48 flex-col items-center justify-center gap-3 text-center"><span className="size-10 animate-spin rounded-full border-[3px] border-[#4e3b6c] border-t-lavender" /><p className="font-bold">AI VLM analyzing photo...</p><p className="text-sm text-muted">Simulating a photo verification.</p></div> : <div tabIndex={-1} data-phase-focus><div className="rounded-[18px] border border-[#8271b5] bg-[#35264f] p-4"><span className="mb-3 grid size-10 place-items-center rounded-full bg-[#78e4b1] text-[#163527]"><Icon name="check" /></span><h3 className="font-extrabold">Verified: {zones[zone].name}</h3><p className="mt-1 text-sm text-[#f0e8ff]">~{detected} students detected, {zones[zone].capacity - detected} empty seats.</p><p className="mt-2 text-lg font-extrabold text-lavender">+20 points earned!</p><p className="mt-1 text-sm text-muted">Map and rankings updated.</p></div><button type="button" className={`${primary} mt-4`} onClick={onClose}>Done</button></div>}
  </dialog>
}

export default function App() {
  const [page, setPage] = useState<Page>('home'), [menu, setMenu] = useState(false)
  const [selected, setSelected] = useState<number | null>(null), [submit, setSubmit] = useState<number | null>(null)
  const [spots, setSpots] = useState(initialSpots), [history, setHistory] = useState(initialHistory)
  const [prefs, setPrefs] = useState([true, true])
  const [now, setNow] = useState(() => new Date())
  const content = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const detail = useRef<HTMLDivElement>(null)
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 30_000); return () => window.clearInterval(id) }, [])
  useEffect(() => { content.current?.scrollTo(0, 0) }, [page])
  const points = 230 + (history.length - initialHistory.length) * 20
  const ranking = [...students, { ...me, points, self: true }].sort((a,b) => b.points - a.points)
  const navigate = (next: Page) => { setPage(next); setMenu(false); setSelected(null); content.current?.scrollTo(0, 0) }
  const select = (i: number) => {
    setSelected(i)
    window.requestAnimationFrame(() => detail.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
  }
  const commit = (update: Update) => {
    setSpots(prev => prev.map((s, i) => i === update.zone ? update : s))
    setHistory(prev => [update, ...prev])
  }
  const titles: Record<Exclude<Page,'home'>,[string, string]> = {
    map: ['FSKTM Map', 'Tap a spot to see how busy it is.'], leaderboard: ['Leaderboard', 'Campus contributors ranked by points.'],
    badges: ['Badges & Achievements', 'Earn badges by sharing updates.'], history: ['Your Update History', 'Your verified campus check-ins.'],
    settings: ['Profile & Settings', 'Your student profile and preferences.'],
  }
  const openCount = spots.filter(s => s.level === 'Low').length
  let body: ReactNode
  if (page === 'home') {
    body = <>
      <div className="mb-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-extrabold tracking-[.19em] text-lavender uppercase">UM · FCSIT</p><span className="inline-flex items-center gap-1.5 rounded-full border border-[#3e534b] bg-[#1b2b25] px-2.5 py-1 text-xs font-bold text-[#9bf1c1]"><span className="size-1.5 rounded-full bg-current shadow-[0_0_7px_currentColor]" />Live campus</span></div>
        <h1 className="text-[clamp(27px,8.5vw,35px)] leading-[1.13] font-extrabold tracking-[-.045em]">Welcome, <span className="text-lavender">Yee Wing.</span></h1>
        <button onClick={() => setSubmit(defaultZone)} className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-[#594136] bg-[#2a211e] px-2.5 text-left text-sm leading-tight font-semibold text-[#ffd098]"><Icon name="bolt" size={15} />Update now to stay on the leaderboard!</button>
      </div>
      <section aria-labelledby="map-heading">
        <div className="mb-2 flex items-end justify-between gap-2"><div><h2 id="map-heading" className="text-xl leading-tight font-extrabold tracking-tight">Find a study spot</h2><p className="mt-1 text-sm text-muted">{openCount} of {spots.length} spots have low crowds</p></div><button onClick={() => navigate('map')} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-1 text-sm font-bold text-lavender hover:bg-panel">Full map <Icon name="expand" size={16} /></button></div>
        <div className="overflow-hidden rounded-[19px] border border-[#534664]"><CampusMap spots={spots} selected={selected} onSelect={i => { navigate('map'); select(i) }} /><Legend /></div>
      </section>
      <button className={`${primary} mt-4 justify-between`} onClick={() => setSubmit(defaultZone)}><span className="flex items-center gap-2"><Icon name="plus" size={20} />Submit Update</span><Icon name="arrow" size={19} /></button>
      <section className="mt-5" aria-labelledby="quick-heading"><h2 id="quick-heading" className="mb-2 text-base font-extrabold">Quick actions</h2><div className="grid grid-cols-4 gap-1.5">{quick.map(q => <button key={q.id} aria-label={q.action} onClick={() => navigate(q.id)} className="group flex min-h-[74px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-[14px] border border-edge bg-panel p-1 text-center text-sm leading-tight font-bold text-muted transition-colors hover:bg-[#312643]"><span className="grid size-8 place-items-center rounded-[10px] bg-[#332749] text-lavender group-hover:bg-[#44325e]"><Icon name={q.icon} size={18} /></span>{q.text}</button>)}</div></section>
    </>
  } else {
    body = <><PageTitle title={titles[page][0]} subtitle={titles[page][1]} goBack={() => navigate('home')} />
      {page === 'map' && <><div className="overflow-hidden rounded-[19px] border border-[#534664]"><CampusMap spots={spots} selected={selected} onSelect={select} full /><Legend /></div><div ref={detail} className="mt-3">{selected === null ? <div className={`${panel} flex items-center gap-3 p-4 text-sm text-muted`}><Icon name="pin" size={19} />Choose a pin to see seats and peak hours.</div> : <SpotDetail spot={spots[selected]} close={() => setSelected(null)} open={() => setSubmit(selected)} />}</div></>}
      {page === 'leaderboard' && <Leaderboard ranking={ranking} />}
      {page === 'badges' && <Badges history={history} points={points} />}
      {page === 'history' && <History history={history} />}
      {page === 'settings' && <Settings points={points} count={history.length} prefs={prefs} toggle={i => setPrefs(prev => prev.map((v, j) => i === j ? !v : v))} />}
    </>
  }
  return <div className="grid min-h-dvh place-items-center bg-[#101015] sm:bg-[radial-gradient(ellipse_at_50%_38%,#272036_0%,#15131d_43%,#0f0f14_77%)] sm:px-4 sm:py-5">
    <div className="relative flex h-dvh w-full max-w-[440px] flex-col overflow-hidden bg-base text-ink sm:h-[min(880px,calc(100dvh-40px))] sm:min-h-[550px] sm:rounded-[46px] sm:border-[6px] sm:border-[#34313d] sm:shadow-[0_0_0_1px_#4a4555,0_24px_85px_#0009]">
      <div aria-hidden="true" className="relative h-[max(48px,env(safe-area-inset-top))] shrink-0 text-ink">
        <span className="absolute top-[15px] left-6 text-sm font-extrabold tabular-nums">{now.getHours() % 12 || 12}:{String(now.getMinutes()).padStart(2, '0')}</span>
        <span className="absolute top-[8px] left-1/2 h-[29px] w-[104px] -translate-x-1/2 rounded-full bg-[#050506]"><span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[#161522] ring-1 ring-[#221e30]" /></span>
        <svg viewBox="0 0 58 15" className="absolute top-[17px] right-5 h-[15px] w-[56px]" fill="currentColor"><path d="M1 10h2v4H1zm4-2h2v6H5zm4-2h2v8H9zm4-3h2v11h-2z"/><path d="M21 6q6-6 12 0m-10 3q4-4 8 0m-6 3q2-2 4 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><rect x="37" y="4" width="17" height="9" rx="2" fill="none" stroke="currentColor"/><rect x="39" y="6" width="13" height="5" rx="1"/><path d="M55 6h2v5h-2z"/></svg>
      </div>
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-edge bg-base px-4 pb-2.5 sm:px-5" onKeyDown={event => { if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus() } }}>
        <button onClick={() => navigate('home')} aria-label="SpotFSKTM home" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-left">
          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-lavender text-[#342153]"><Icon name="pin" size={22} /></span><span className="truncate text-xl font-extrabold tracking-tight">Spot<span className="text-lavender">FSKTM</span></span>
        </button>
        <div className="flex gap-2"><button className={iconButton} aria-label="Profile and settings" onClick={() => navigate('settings')}><Icon name="user" size={19} /></button><button ref={menuButton} className={iconButton} aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu(v => !v)}><Icon name={menu ? 'close' : 'menu'} size={20} /></button></div>
        {menu && <nav id="site-nav" aria-label="Main navigation" className="absolute top-full right-3 left-3 mt-2 space-y-1 rounded-[18px] border border-[#665483] bg-[#242031] p-2 shadow-2xl">{routes.map(r => <button key={r.id} aria-current={page === r.id ? 'page' : undefined} onClick={() => navigate(r.id)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold hover:bg-[#3e3154] ${page === r.id ? 'bg-[#3e3154] text-lavender' : 'text-ink'}`}><Icon name={r.icon} size={18} /><span className="flex-1">{r.label}</span><Icon name="chevron" size={15} /></button>)}</nav>}
      </header>
      {menu && <div className="absolute inset-0 z-10 bg-black/50" onClick={() => { setMenu(false); menuButton.current?.focus() }} aria-hidden="true" />}
      <main ref={content} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] px-4 pt-4 pb-4 sm:px-5">{body}</main>
      <div aria-hidden="true" className="grid min-h-[19px] shrink-0 place-items-center pb-[env(safe-area-inset-bottom)]"><span className="h-1 w-[112px] rounded-full bg-[#77717f]" /></div>
      {submit !== null && <SubmitDialog initialZone={submit} initialLevel={spots[submit].level} onClose={() => setSubmit(null)} onCommit={commit} />}
    </div>
  </div>
}
