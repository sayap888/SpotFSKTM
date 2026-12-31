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
  { name: 'Embun Cafe', floor: 'Cafe seating, FCSIT campus', x: 228, y: 112, labelAbove: true, capacity: 100, bars: [18, 26, 57, 100, 88, 67, 58, 40, 31, 20] },
]
// Block locations: https://fsktm.um.edu.my/facilities-a and /facilities-b.
// Seat counts: https://fsktm.um.edu.my/development. Map is schematic, not a surveyed floor plan.
type RoomInfo={name:string;code:string;block:string;capacity:number;kind:'lab'|'room'|'public';access:string;retired?:boolean;demoCapacity?:boolean}
const labInfo:RoomInfo[]=[
  {
    "name": "Micro Lab 1 (MM1)",
    "code": "MM1",
    "block": "A",
    "capacity": 52,
    "kind": "lab",
    "access": "Undergraduate students"
  },
  {
    "name": "Micro Lab 2 (MM2)",
    "code": "MM2",
    "block": "A",
    "capacity": 30,
    "kind": "lab",
    "access": "Undergraduate students"
  },
  {
    "name": "CCNA Lab",
    "code": "CCNA",
    "block": "A",
    "capacity": 41,
    "kind": "lab",
    "access": "FCSIT students"
  },
  {
    "name": "Micro Lab 3 (MM3)",
    "code": "MM3",
    "block": "B",
    "capacity": 60,
    "kind": "lab",
    "access": "Undergraduate and postgraduate students"
  },
  {
    "name": "Micro Lab 4 (MM4)",
    "code": "MM4",
    "block": "B",
    "capacity": 60,
    "kind": "lab",
    "access": "Undergraduate and postgraduate students"
  },
  {
    "name": "Micro Lab 6 (MM6)",
    "code": "MM6",
    "block": "B",
    "capacity": 45,
    "kind": "lab",
    "access": "Multimedia courses have priority"
  },
  {
    "name": "iOS Application Development Lab",
    "code": "iOS",
    "block": "B",
    "capacity": 20,
    "kind": "lab",
    "access": "Multimedia students only",
    "retired": true
  },
  {
    "name": "Stroustrup Lab 1",
    "code": "SL1",
    "block": "B",
    "capacity": 42,
    "kind": "lab",
    "access": "Undergraduate students",
    "retired": true
  },
  {
    "name": "Postgraduate Lab (ML)",
    "code": "ML",
    "block": "A",
    "capacity": 33,
    "kind": "lab",
    "access": "All FCSIT students (undergraduate and postgraduate)"
  },
  {
    "name": "Robotic Lab",
    "code": "Robot",
    "block": "A",
    "capacity": 10,
    "kind": "lab",
    "access": "Course activities; faculty permission required",
    "retired": true
  },
  {
    "name": "Lecture Room 1 (BK1)",
    "code": "BK1",
    "block": "A",
    "capacity": 30,
    "kind": "room",
    "access": "Teaching room; confirm permission"
  },
  {
    "name": "Lecture Room 2 (BK2)",
    "code": "BK2",
    "block": "A",
    "capacity": 30,
    "kind": "room",
    "access": "Teaching room; confirm permission"
  },
  {
    "name": "Lecture Hall 1 (DK1)",
    "code": "DK1",
    "block": "B",
    "capacity": 300,
    "kind": "room",
    "access": "Teaching hall; confirm permission",
    "retired": true
  },
  {
    "name": "Lecture Hall 2 (DK2)",
    "code": "DK2",
    "block": "B",
    "capacity": 400,
    "kind": "room",
    "access": "Teaching hall; confirm permission",
    "retired": true
  },
  {
    "name": "The Cube",
    "code": "Cube",
    "block": "A",
    "capacity": 30,
    "kind": "public",
    "access": "All FCSIT students"
  },
  {
    "name": "Micro Lab 7 (MM7)",
    "code": "MM7",
    "block": "B",
    "capacity": 40,
    "kind": "lab",
    "access": "All FCSIT students",
    "demoCapacity": true
  },
  {
    "name": "Micro Lab 8 (MM8)",
    "code": "MM8",
    "block": "B",
    "capacity": 40,
    "kind": "lab",
    "access": "All FCSIT students",
    "demoCapacity": true
  }
]
const labStart = zones.length
zones.push(...labInfo.map(l=>({name:l.name,floor:l.kind==='public'?'Public study area, Block '+l.block+' FCSIT':'Block '+l.block+' FCSIT',x:l.kind==='public'?220:0,y:l.kind==='public'?174:0,labelAbove:l.kind==='public',capacity:l.capacity,bars:l.kind==='public'?[18,30,48,68,76,58,45,35,22,15]:[20,45,70,80,65,50,70,35,30,20]})))
// isLab is the scheduled-room predicate retained for existing submission logic.
const isLab=(i:number)=>i>=labStart&&labInfo[i-labStart]?.kind!=='public'
// Preserve zone indices for saved records, including The Cube and retired rooms.
const activeZone=(i:number)=>i>=0&&i<zones.length&&(i<labStart||!labInfo[i-labStart]?.retired)
const publicZone=(i:number)=>activeZone(i)&&!isLab(i)
const isComputerLab=(i:number)=>isLab(i)&&labInfo[i-labStart].kind==='lab'
const bookings:number[][][][]=[[[[8,14],[15,16]],[[8,16],[18,21]],[[10,11],[12,17],[18,21]],[[9,12],[14,16]],[[9,11]]],[[],[[11,12]],[[8,10],[11,12]],[[10,12]],[]],[[[14,18]],[[8,10],[11,16]],[[12,16]],[[10,12]],[]],[[[8,14],[15,16]],[[8,16],[18,21]],[[8,12],[14,17]],[[9,12],[14,16]],[]],[[[8,14]],[[8,17]],[[10,12],[14,17]],[[8,12],[14,16]],[]],[[[9,11],[14,16]],[[10,12]],[[9,12]],[[10,12],[14,16]],[]],[[[10,12]],[[14,16]],[[10,12],[14,16]],[[9,11]],[]],[[[8,10]],[[10,12],[14,16]],[[9,11]],[[10,12]],[]],[[],[[8,17]],[],[[10,11]],[]],[[[10,12]],[[14,16]],[[10,12]],[[14,16]],[]],[[[10,17]],[[8,16],[18,21]],[[8,10],[11,12],[14,19]],[[9,12],[14,16]],[[10,12]]],[[[10,14]],[[11,12]],[[8,13],[18,21]],[[9,12],[14,15]],[]],[[[8,16]],[[8,10],[12,18]],[[8,12],[14,21]],[[8,12],[14,16]],[[9,11]]],[[[8,10],[12,16]],[[8,10],[12,18]],[[8,10],[12,14],[15,21]],[[8,12],[14,17]],[[10,12]]],[[],[],[],[],[]],[[[9,12],[14,16]],[[10,12],[14,17]],[[9,11],[14,16]],[[10,12],[14,16]],[]],[[[10,12],[14,17]],[[9,12],[14,16]],[[10,12],[14,17]],[[9,12],[14,16]],[]]]
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
// Kuala Lumpur public holidays, including published replacement holidays (2026–2027).
// Update annually and when the government announces changes to religious dates.
// Sources: https://publicholidays.com.my/kuala-lumpur/ ; https://www.kabinet.gov.my/
const holidayDates=new Set([
 '2026-01-01','2026-02-01','2026-02-02','2026-02-03','2026-02-17','2026-02-18','2026-03-07','2026-03-20','2026-03-21','2026-03-22','2026-03-23','2026-05-01','2026-05-27','2026-05-31','2026-06-01','2026-06-02','2026-06-17','2026-08-25','2026-08-31','2026-09-16','2026-11-08','2026-11-09','2026-12-25',
 '2027-01-01','2027-01-22','2027-02-01','2027-02-06','2027-02-07','2027-02-08','2027-02-24','2027-03-10','2027-03-11','2027-05-01','2027-05-17','2027-05-20','2027-06-06','2027-06-07','2027-06-08','2027-08-15','2027-08-16','2027-08-31','2027-09-16','2027-10-28','2027-12-25'
])
function malaysiaTime(date=new Date()){
 const local=new Date(date.getTime()+8*3600000)
 return {date:local.toISOString().slice(0,10),day:(local.getUTCDay()+6)%7,hour:local.getUTCHours()+local.getUTCMinutes()/60}
}
const closesAt=(i:number)=>zones[i].name==='Embun Cafe'?17:18
function closure(i:number,t=malaysiaTime()):string|null{
 if(holidayDates.has(t.date))return 'Public holiday'
 if(t.day>=5)return 'Weekend'
 if(t.hour<8||t.hour>=closesAt(i))return 'Outside opening hours'
 return null
}
type LabStatus='In class'|'No scheduled class'|'Closed'
function labStatus(i:number,day:number,hour:number,date?:string):LabStatus{
 if((date&&holidayDates.has(date))||day<0||day>4||hour<8||hour>=closesAt(i))return 'Closed'
 const slots=bookings[i-labStart][day]
 return slots.some(([a,b])=>hour>=a&&hour<b)?'In class':'No scheduled class'
}
function currentLabStatus(i:number,t=malaysiaTime()):LabStatus{return labStatus(i,t.day,t.hour,t.date)}
const labColor=(status:LabStatus)=>status==='In class'?'#ffa1a8':status==='No scheduled class'?'#78e4b1':'#b9b0cd'
function LabBadge({zone,date=new Date()}:{zone:number;date?:Date}){const status=currentLabStatus(zone,malaysiaTime(date));return <span className="rounded-full border border-current/20 px-2 py-1 text-xs font-bold" style={{color:labColor(status)}}>{status}</span>}
function effectiveLevel(spot:Update,t=malaysiaTime()):Level{
 // Today's actual reports take precedence over the weekday forecast.
 if(t.day!==4||(spot.time>0&&spot.contributor&&malaysiaTime(new Date(spot.time)).date===t.date))return spot.level
 return spot.level==='Crowded'?'Moderate':'Low'
}
function crowdPercent(spot:Update,t=malaysiaTime()):number{
 const level=effectiveLevel(spot,t)
 return t.day===4&&!(spot.time>0&&spot.contributor&&malaysiaTime(new Date(spot.time)).date===t.date)?Math.round(occupancy[spot.level]*0.55):occupancy[level]
}
function SpotBadge({spot}:{spot:Update}){
 return closure(spot.zone)?<span className="rounded-full border border-current/20 px-2 py-1 text-xs font-bold text-muted">Closed</span>:isLab(spot.zone)?<LabBadge zone={spot.zone}/>:<Status level={effectiveLevel(spot)}/>
}
function weekDate(day:number,t=malaysiaTime()){return new Date(Date.parse(t.date+'T00:00:00Z')+(day-t.day)*86400000).toISOString().slice(0,10)}
function predictedCrowd(zone:number,day:number,hour:number):number{
 if(hour<8||hour>=closesAt(zone)||holidayDates.has(weekDate(day)))return 0
 const baseline=hour===8?18:zones[zone].bars[Math.min(hour-9,zones[zone].bars.length-1)]
 const weekday=Math.max(10,Math.min(98,baseline+((day*7+zone*3+hour*5)%13-6)))
 return day===4?Math.round(Math.min(weekday,baseline)*0.55):weekday
}
function LabSchedule({zone}:{zone:number}){
 const current=malaysiaTime(),[day,setDay]=useState(Math.min(Math.max(current.day,0),4))
 const blocks:{start:number;end:number;status:LabStatus}[]=[]
 for(let h=8;h<closesAt(zone);h++){const status=labStatus(zone,day,h,weekDate(day)),last=blocks[blocks.length-1];if(last?.status===status)last.end=h+1;else blocks.push({start:h,end:h+1,status})}
 const fmt=(h:number)=>String(h).padStart(2,'0')+':00'
 return <section className="mt-4 rounded-xl bg-[#422c80] p-3 space-y-3"><h3 className="font-bold">Weekly availability (MYT)</h3><p className="text-xs">8:00 AM – 6:00 PM</p><div className="grid grid-cols-5 gap-1">{days.slice(0,5).map((d,i)=><button key={d} type="button" aria-pressed={day===i} className={'rounded-lg px-1 py-2 text-xs font-bold '+(day===i?'bg-lavender text-[#251640]':'bg-black/20 text-white')} onClick={()=>setDay(i)}>{d}</button>)}</div>{blocks.map(b=><div key={b.start} className="flex justify-between items-center gap-2 text-xs"><span>{fmt(b.start)}–{fmt(b.end)}</span><b style={{color:labColor(b.status)}}>{b.status}</b></div>)}</section>
}
const defaultZone = zones.findIndex(zone => zone.name === 'Foyer A')
type Result = 'Verified' | 'Unverified' | 'Pending' | 'Check-in'
type Update = { zone: number; level: Level; time: number; note?: string; result?: Result; contributor?: string }
const QUICK_CHECK_IN_COOLDOWN_MS=60*60*1000
function nextQuickCheckInAt(history:Update[]):number{
  const last=history.reduce((latest,u)=>u.result==='Check-in'?Math.max(latest,u.time):latest,0)
  return last?last+QUICK_CHECK_IN_COOLDOWN_MS:0
}
function cooldownLabel(ms:number):string{
  const seconds=Math.max(0,Math.ceil(ms/1000))
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
}
const earned = (u: Update) => !u.result || u.result === 'Verified' ? 20 : u.result === 'Check-in' ? 5 : 0
const verified = (u: Update) => !u.result || u.result === 'Verified'
const amenities = [['Wi-Fi','Sockets','Group discussion'],['Wi-Fi','Sockets','Group discussion'],['Wi-Fi','Sockets','Quiet'],['Wi-Fi','Sockets','Quiet'],['Wi-Fi','Group discussion']]
const filters = ['All','Low crowd','Quiet','Group discussion','Has power sockets','Computer labs','Lecture & meeting rooms','No scheduled class']
const labAmenities=['Wi-Fi','Sockets','Computers']
const zoneAmenities=(i:number)=>i>=labStart&&labInfo[i-labStart].kind==='public'?['Wi-Fi','Group discussion']:isComputerLab(i)?labAmenities:isLab(i)?['Wi-Fi',...(labInfo[i-labStart].code==='BK2'?['Group discussion']:[])]:amenities[i]
const field = 'mt-2 block min-h-11 w-full rounded-xl border border-edge bg-base px-3 py-2 text-sm'
const secondary = 'min-h-11 rounded-xl border border-edge bg-panel px-3 py-2 text-sm font-bold text-lavender'
const minutesAgo = (n: number) => Date.now() - n * 60_000
const initialSpots: Update[] = [
  { zone: 0, level: 'Moderate', time: minutesAgo(4) }, { zone: 1, level: 'Low', time: minutesAgo(7) },
  { zone: 2, level: 'Low', time: minutesAgo(30) }, { zone: 3, level: 'Low', time: minutesAgo(2) },
  { zone: 4, level: 'Moderate', time: minutesAgo(6) },
]
initialSpots.push(...labInfo.map((l,i):Update=>({zone:labStart+i,level:'Low',time:l.kind==='public'?minutesAgo(5):0})))
const initialHistory: Update[] = [
  { zone: 0, level: 'Moderate', time: minutesAgo(72) }, { zone: 3, level: 'Low', time: minutesAgo(1530) },
  { zone: 1, level: 'Crowded', time: minutesAgo(2850) }, { zone: 2, level: 'Low', time: minutesAgo(4430) },
]
function freeSeats(spot:Update):number|null{
 const cap=zones[spot.zone].capacity
 if(closure(spot.zone))return 0
 if(isLab(spot.zone)){if(currentLabStatus(spot.zone)==='In class')return 0;if(spot.time===0)return cap}
 return cap-Math.round(cap*crowdPercent(spot)/100)
}
const relative = (time: number) => {
  const mins = Math.max(0, Math.floor((Date.now() - time) / 60_000))
  return mins === 0 ? 'Just now' : mins < 60 ? `${mins} min${mins === 1 ? '' : 's'} ago` : mins < 1440 ? `${Math.floor(mins / 60)} hr ago` : `${Math.floor(mins / 1440)}d ago`
}
const routes = [
  { id: 'home', label: 'Home', icon: 'home' }, { id: 'map', label: 'FSKTM Map', icon: 'map' },
  { id: 'leaderboard', label: 'Leaderboard', icon: 'trophy' }, { id: 'badges', label: 'Badges', icon: 'medal' },
  { id: 'history', label: 'Your Update History', icon: 'history' }, { id: 'settings', label: 'Settings', icon: 'settings' },
] as const
type Page = typeof routes[number]['id'] | 'notifications' | 'trends'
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

function CampusMap({ spots, selected, onSelect, full = false, matches = zones.map((_,i) => i).filter(activeZone) }: { spots: Update[]; selected: number | null; onSelect: (n: number) => void; full?: boolean; matches?: number[] }) {
  const [blockView,setBlockView]=useState<'A'|'B'|null>(null)
  const blockIds=(block:string)=>labInfo.map((l,j)=>({l,i:labStart+j})).filter(({l,i})=>l.block===block&&activeZone(i)&&isLab(i)).map(({i})=>i)
  return <div><div className={`relative isolate overflow-hidden bg-[#d0c5f4] ${full ? 'h-[clamp(315px,48dvh,470px)]' : 'aspect-[380/270]'}`}>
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
    {zones.map((zone,i)=>({zone,i})).filter(({i})=>publicZone(i)).map(({zone,i}) => <button key={zone.name} type="button" aria-label={`${zone.name}, ${closure(i)?'Closed':effectiveLevel(spots[i])+' crowd'}`} aria-pressed={selected === i} disabled={!matches.includes(i)} onClick={() => onSelect(i)} className={`group absolute flex min-h-11 min-w-11 -translate-x-1/2 items-center gap-0.5 rounded-xl focus-visible:z-10 focus-visible:outline-[#291646] ${zone.labelAbove ? 'mt-3 -translate-y-full flex-col-reverse justify-start' : '-mt-3 flex-col justify-start'} ${selected === i ? 'z-10' : ''}`} style={{ left: `${zone.x / 310 * 100}%`, top: `${zone.y / 380 * 100}%`, opacity: matches.includes(i) ? 1 : 0.25 }}>
      <span className={`grid size-6 shrink-0 place-items-center rounded-full border border-[#402968] text-[#262037] shadow-sm transition-transform group-hover:scale-110 ${selected === i ? 'ring-2 ring-white' : ''}`} style={{ background: closure(i)?'#b9b0cd':colors[effectiveLevel(spots[i])] }}><Icon name="pin" size={15} /></span>
      <span className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs leading-4 font-extrabold shadow-sm ${zone.name === 'Foyer B' ? '-translate-x-3' : ''} ${selected === i ? 'bg-[#402568] text-white' : 'bg-[#f6efff] text-[#321b51]'}`}>{zone.name}</span>
    </button>)}
    {(['A','B'] as const).map(block=>{const ids=blockIds(block),count=ids.filter(i=>matches.includes(i)).length;return <button key={block} type="button" aria-pressed={blockView===block} onClick={()=>setBlockView(prev=>prev===block?null:block)} className="absolute rounded-lg bg-[#402968] px-3 py-2 text-xs font-bold text-white shadow-md" style={{left:block==='A'?'58%':'8%',bottom:'5%',opacity:count?1:.4}}>Block {block} · {count}/{ids.length} <span aria-hidden="true">⌄</span></button>})}
  </div>
  {blockView&&<section className="bg-[#2b233a] p-3"><div className="mb-2 flex items-center justify-between"><b className="text-sm">Block {blockView}</b><button type="button" aria-label="Close block" className="text-lavender p-2" onClick={()=>setBlockView(null)}><Icon name="close" size={16}/></button></div><div className="grid grid-cols-3 gap-2">{blockIds(blockView).map(i=><button key={i} type="button" disabled={!matches.includes(i)} aria-pressed={selected===i} onClick={()=>onSelect(i)} className={'flex items-center gap-1 rounded-lg border border-edge bg-panel px-2 py-3 text-xs font-bold '+(matches.includes(i)?'':'opacity-30 ')+(selected===i?'ring-2 ring-lavender':'')}><span className="size-2 shrink-0 rounded-full" style={{background:labColor(currentLabStatus(i))}}/>{labInfo[i-labStart].code}</button>)}</div></section>}
  </div>
}

function Legend() {
  return <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-edge bg-panel px-2 py-3">{levels.map(level => <span key={level} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted"><span className="size-2 rounded-full" style={{ background: colors[level] }} />{level}</span>)}</div>
}

function SpotDetail({ spot, close, open, trends, subscribed, toggle }: { spot: Update; close: () => void; open: () => void; trends: () => void; subscribed: boolean; toggle: () => void }) {
  const zone = zones[spot.zone], percent = crowdPercent(spot), closed=closure(spot.zone)
  const bars=Array.from({length:closesAt(spot.zone)-8},(_,i)=>predictedCrowd(spot.zone,Math.min(malaysiaTime().day,4),8+i))
  const peak = 8 + bars.indexOf(Math.max(...bars))
  return <section className="rounded-[22px] border border-[#8a71ca] bg-[#5b3fa8] p-4 text-white">
    <div className="flex items-start justify-between gap-2"><div><h2 className="text-xl font-extrabold">{zone.name}</h2><p className="text-sm text-[#f0e9ff]">{zone.floor}</p></div><button className={`${iconButton} !border-white/30 !bg-black/15 !text-white`} onClick={close} aria-label="Close spot details"><Icon name="close" size={18} /></button></div>
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><SpotBadge spot={spot}/>{!closed&&!isLab(spot.zone)&&<span className="text-sm font-bold">{percent}% full</span>}</div>
    {closed&&<p className="mt-2 text-sm font-semibold">{closed}</p>}{!closed&&!isLab(spot.zone)&&<><div className="mt-2 h-2 overflow-hidden rounded-full bg-black/30" role="progressbar" aria-label="Current occupancy" aria-valuenow={percent}><div className="h-full rounded-full" style={{ width: `${percent}%`, background: colors[effectiveLevel(spot)] }} /></div>
    <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm"><b>~{zone.capacity - Math.round(zone.capacity * percent / 100)} seats available</b><span>{relative(spot.time) === 'Just now' ? 'Updated just now' : `Updated ${relative(spot.time)}`}</span></div>
    <div className="mt-4 rounded-xl bg-[#422c80] p-3"><p className="text-sm font-bold">Typical occupancy by hour</p><div className="mt-2 flex h-12 items-end gap-1.5" role="img" aria-label={`Estimated occupancy during opening hours; peak at ${peak % 12 || 12}${peak >= 12 ? 'pm' : 'am'}`} >{bars.map((bar, i) => <div key={i} className={`flex-1 rounded-t ${bar === Math.max(...bars) ? 'bg-[#ffd080]' : 'bg-[#c9b8f5]'}`} style={{ height: `${bar}%` }} />)}</div><div className="mt-1 flex justify-between text-xs font-bold text-[#efebff]"><span>8am</span><span>12pm</span><span>3pm</span><span>{closesAt(spot.zone)===17?'5pm':'6pm'}</span></div></div>
    </>}{isLab(spot.zone)&&<>{!closed&&<div className="mt-3 flex justify-between gap-2 text-sm"><b>{freeSeats(spot)??'—'} seats free</b><span className="text-xs">{spot.time===0?'Capacity estimate':'Reported estimate'}</span></div>}<LabSchedule key={spot.zone} zone={spot.zone}/></>}<p className="mt-3 text-sm font-bold">Capacity: {zone.capacity} seats </p><p className="mt-1 text-sm">Mon–Fri · 8:00 AM – {closesAt(spot.zone)===17?'5:00 PM':'6:00 PM'}</p><div className="mt-2 flex flex-wrap gap-2">{zoneAmenities(spot.zone).map(a => <span key={a} className="rounded-full bg-black/20 px-2 py-1 text-xs">{a}</span>)}</div><label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={subscribed} onChange={toggle} />Notify me when available</label>{!isLab(spot.zone)&&<button className={`${secondary} mt-3 w-full`} onClick={trends}>View trends</button>}<button className={`${primary} mt-4`} disabled={!!closed||(isLab(spot.zone)&&currentLabStatus(spot.zone)==='In class')} onClick={open}><Icon name="plus" size={19} />Update This Spot</button>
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
const demoEmail='yeewing@siswa.um.edu.my'
type Account={name:string;verifier:string;salt:string;history:Update[]}
type Accounts=Record<string,Account>
const accountKey='spotfsktm.accounts.v2'
function readAccounts():Accounts{try{const raw=localStorage.getItem(accountKey);return raw?JSON.parse(raw):{}}catch{return {}}}
function writeAccounts(accounts:Accounts){try{localStorage.setItem(accountKey,JSON.stringify(accounts))}catch{/* browser storage unavailable */}}
const initialsFor=(name:string)=>name.trim().split(/\s+/).slice(0,2).map(x=>x[0]?.toUpperCase()??'').join('')||'?'
async function passwordVerifier(password:string,salt:string){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+password));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
const accountPoints=(history:Update[],email:string)=>email===demoEmail?230+history.slice(0,Math.max(0,history.length-initialHistory.length)).reduce((sum,u)=>sum+earned(u),0):history.reduce((sum,u)=>sum+earned(u),0)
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
    <ol className="space-y-2">{ranking.map((s, i) => <li key={s.name} className={`flex items-center gap-3 rounded-[15px] border px-3 py-2.5 ${s.self ? 'border-[#9e84db] bg-[#362854]' : 'border-edge bg-panel'}`}><span className="w-5 shrink-0 text-sm font-bold text-muted">{i + 1}</span><Avatar {...s} /><span className="min-w-0 flex-1 text-sm font-bold">{s.self ? 'You – '+s.name : s.name}</span><span className="shrink-0 text-sm font-extrabold text-lavender">{s.points} pts</span></li>)}</ol>
  </>
}

function Badges({ history, points }: { history: Update[]; points: number }) {
  const badges: { name: string; desc: string; icon: IconName; count: number; target: number }[] = [
    { name: 'First Check-In', desc: 'Submit your first update.', icon: 'pin', count: history.length, target: 1 },
    { name: 'Peak Hour Scout', desc: 'Report 3 crowded spots.', icon: 'bolt', count: history.filter(x => x.level === 'Crowded' && (verified(x) || x.result === 'Check-in')).length, target: 3 },
    { name: 'AI Verifier', desc: 'Verify 5 photo updates.', icon: 'spark', count: history.filter(verified).length, target: 5 },
    { name: 'Top Contributor', desc: 'Reach 400 contribution points.', icon: 'trophy', count: points, target: 400 },
  ]
  return <div className="grid grid-cols-2 gap-3">{badges.map(b => {
    const unlocked = b.count >= b.target
    return <article key={b.name} className={`flex flex-col rounded-[18px] border p-3.5 ${unlocked ? 'border-[#8269bd] bg-[#352650]' : 'border-edge bg-panel'}`}><span className={`mb-3 grid size-11 place-items-center rounded-xl ${unlocked ? 'bg-lavender text-[#382356]' : 'bg-[#312a3c] text-lavender'}`}><Icon name={b.icon} /></span><h2 className="text-sm font-extrabold">{b.name}</h2><p className="mt-1 mb-3 flex-1 text-sm text-muted">{b.desc}</p><div className="h-1.5 rounded-full bg-black/35" role="progressbar" aria-label={b.name} aria-valuenow={Math.min(b.count, b.target)} aria-valuemax={b.target}><div className="h-full rounded-full bg-lavender" style={{ width: `${Math.min(100, b.count / b.target * 100)}%` }} /></div><span className="mt-2 flex items-center gap-1 text-xs font-bold text-lavender"><Icon name={unlocked ? 'check' : 'lock'} size={13} />{unlocked ? 'Unlocked' : `Locked · ${b.count}/${b.target}`}</span></article>
  })}</div>
}

function History({ history }: { history: Update[] }) {
  if(!history.length)return <div className={panel+' p-6 text-center text-muted'}><Icon name="history"/><p className="mt-3 font-bold">No updates yet</p><p className="mt-1 text-sm">Submit your first campus update to start earning points.</p></div>
  return <ol className="space-y-3">{history.map((row, i) => <li key={`${row.time}-${i}`} className={`${panel} p-4`}><div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#302642] text-lavender"><Icon name="pin" size={18} /></span><div><h2 className="text-sm font-extrabold">{zones[row.zone].name}</h2><time className="text-sm text-muted" dateTime={new Date(row.time).toISOString()}>{relative(row.time)}</time></div></div><span className="shrink-0 text-sm font-extrabold text-lavender">{earned(row) ? "+" : ""}{earned(row)} pts</span></div><div className="mt-3 flex flex-wrap items-center gap-2"><Status level={row.level} /><span className="flex items-center gap-1 rounded-full bg-[#312647] px-2.5 py-1 text-xs font-bold text-lavender"><Icon name={verified(row) ? "check" : "clock"} size={13} />{row.result === "Check-in" ? "Check-in · +5 pts" : row.result === "Unverified" ? "Unverified · 0 pts" : row.result === "Pending" ? "Pending" : "AI verified"}</span></div>{row.note && <p className="mt-2 break-words text-sm text-muted">{row.note}</p>}</li>)}</ol>
}

function Settings({ points, count, prefs, toggle, name }: { points: number; count: number; prefs: boolean[]; toggle: (n: number) => void; name: string }) {
  const settings = [{ name: 'Push-prompt notifications', desc: 'Remind me to update a study spot.', icon: 'bell' }, { name: 'Privacy & face blurring', desc: 'Prefer blurring faces in photos.', icon: 'shield' }] as const
  return <><section className={`${panel} p-4`}><div className="flex items-center gap-3"><Avatar initials={initialsFor(name)} color={me.color} big /><div><h2 className="text-xl font-extrabold">{name}</h2><span className="mt-1 inline-block rounded-full bg-[#34274b] px-2 py-1 text-xs font-bold text-lavender">FCSIT Student</span></div></div><dl className="mt-4 grid grid-cols-2 gap-2">{[[points, 'Total points'], [count, 'Verified uploads']].map(([value,label]) => <div key={label} className="rounded-xl bg-[#2b233a] p-3"><dd className="text-xl font-extrabold text-lavender">{value}</dd><dt className="text-sm text-muted">{label}</dt></div>)}</dl></section><h2 className="mt-6 mb-2 font-extrabold">Preferences</h2><div className={`${panel} divide-y divide-edge`}>{settings.map((item, i) => <div key={item.name} className="flex items-center gap-3 p-3"><span className="text-lavender"><Icon name={item.icon} size={19} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold">{item.name}</p><p className="mt-0.5 text-sm text-muted">{item.desc}</p></div><button type="button" role="switch" aria-label={item.name} aria-checked={prefs[i]} onClick={() => toggle(i)} className="group grid min-h-11 w-12 shrink-0 place-items-center rounded-full"><span className={`relative h-6 w-11 rounded-full transition-colors ${prefs[i] ? 'bg-lavender' : 'bg-[#5a5265]'}`}><span className={`absolute top-1 left-1 size-4 rounded-full transition-transform ${prefs[i] ? 'translate-x-5 bg-[#2f204b]' : 'bg-white'}`} /></span></button></div>)}</div><p className="mt-3 text-sm text-muted">Preferences apply to this session.</p></>
}

function SubmitDialog({ initialZone, initialLevel, onClose, onCommit, outage, consent, grant, nextCheckInAt }: { initialZone: number; initialLevel: Level; onClose: () => void; onCommit: (update: Update) => boolean; outage: boolean; consent: boolean; grant: () => void; nextCheckInAt: number }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const objectUrl = useRef<string | null>(null)
  const timer = useRef<number | null>(null)
  const [zone, setZone] = useState(initialZone), [level, setLevel] = useState<Level>(initialLevel)
  const [note, setNote] = useState('')
  const [result,setResult] = useState<Result>('Verified'), [showConsent,setShowConsent] = useState(false), [agree,setAgree] = useState(false)
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null)
  const [photoReady,setPhotoReady] = useState(false), [photoFailed, setPhotoFailed] = useState(false), [photoError, setPhotoError] = useState('')
  const [clock,setClock]=useState(Date.now)
  const [checkInError,setCheckInError]=useState('')
  const completed=useRef(false)
  const remaining=Math.max(0,nextCheckInAt-clock)
  const classInProgress=isLab(zone)&&currentLabStatus(zone)==='In class'
  const unavailable=!!closure(zone)||classInProgress
  useEffect(()=>{const id=window.setInterval(()=>setClock(Date.now()),1000);return()=>window.clearInterval(id)},[])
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
  const selectPhoto = (file: File) => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current=null;setPhoto(null);setPhotoReady(false);setPhotoFailed(false);setPhotoError('')
    if (!file.size || !(/^(image\/(jpeg|png|webp|gif|avif|heic|heif|bmp))$/i.test(file.type) || (!file.type && /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp)$/i.test(file.name)))) {
      setPhotoError('Choose a valid image file.')
      return
    }
    objectUrl.current=URL.createObjectURL(file)
    setPhoto({url:objectUrl.current,name:file.name})
  }
  const choose = () => {
    if (!consent) { setShowConsent(true); return }
    photoInput.current?.click()
  }
  const finish = (r: Result) => {
    if(completed.current)return
    const accepted=onCommit({zone,level,time:Date.now(),note:note.trim(),result:r})
    if(!accepted){
      setClock(Date.now())
      if(r==='Check-in')setCheckInError('Quick check-in is limited to once every hour across all locations.')
      else setPhotoError('Unable to submit the update. Please try again.')
      setPhase('form');return
    }
    completed.current=true
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    objectUrl.current = null; setPhoto(null); setPhotoReady(false); setResult(r); setPhase('done')
  }
  const quickCheckIn=()=>{
    if(phase!=='form'||completed.current||unavailable)return
    if(nextCheckInAt>Date.now()){setClock(Date.now());setCheckInError('Please wait until your next check-in is available.');return}
    finish('Check-in')
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!photo || !photoReady || photoFailed || phase !== 'form' || completed.current || timer.current!==null) return
    if(closure(zone)||(isLab(zone)&&currentLabStatus(zone)==='In class')){setPhotoError('This location is currently unavailable.');return}
    setPhase('loading')
    timer.current = window.setTimeout(() => {timer.current=null;finish(outage ? 'Pending' : 'Verified')}, 2000)
  }
  const detected = Math.round(zones[zone].capacity * occupancy[level] / 100)
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose() }} aria-labelledby="submit-title" className="fixed inset-x-0 top-auto bottom-[max(12px,env(safe-area-inset-bottom))] mx-auto max-h-[calc(100dvh-32px)] w-[calc(100%-28px)] max-w-[412px] overflow-y-auto rounded-[24px] border border-[#5c4977] bg-panel p-5 text-ink shadow-2xl backdrop:bg-black/75 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2">
    <div className="mb-4 flex items-center justify-between gap-2"><div><p className="text-xs font-extrabold tracking-widest text-lavender uppercase">Campus check-in</p><h2 id="submit-title" className="text-[26px] font-extrabold">Submit Update</h2></div><button type="button" className={iconButton} aria-label="Close update form" onClick={onClose}><Icon name="close" size={18} /></button></div>
    {phase === 'form' ? <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm font-bold">Study zone<select autoFocus value={zone} onChange={e => setZone(Number(e.target.value))} className="mt-2 block min-h-11 w-full rounded-xl border border-edge bg-base px-3 text-sm">{zones.map((z,i) => activeZone(i)?<option value={i} key={z.name}>{z.name}</option>:null)}</select></label>
      {closure(zone)?<p className="text-sm text-muted">Closed · {closure(zone)}</p>:isLab(zone)?<LabBadge zone={zone}/>:null}<fieldset><legend className="text-sm font-bold">Crowd status</legend><div className="mt-2 grid grid-cols-3 gap-2">{levels.map(l => <label key={l} className={`flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl border text-sm font-bold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${l === level ? 'border-lavender bg-[#382951]' : 'border-edge bg-base'}`}><input className="sr-only" type="radio" name="level" checked={l === level} onChange={() => setLevel(l)} /><span className="size-1.5 rounded-full" style={{ background: colors[l] }} />{l}</label>)}</div></fieldset>
      <label className="block text-sm font-bold">Note <span className="font-normal text-muted">(optional)</span><input value={note} onChange={e => setNote(e.target.value)} placeholder="Anything others should know?" maxLength={120} className="mt-2 block min-h-11 w-full rounded-xl border border-edge bg-base px-3 text-sm placeholder:text-muted" /></label>
      <div>
        <p className="mb-2 text-sm font-bold">Study-area photo</p>
        {photo && <figure className="mb-2 overflow-hidden rounded-xl bg-[#34274b]">
          {photoFailed ? <p className="px-3 pt-3 text-sm text-[#ffa1a8]">Unable to open this image. Please choose a different photo.</p> : <img key={photo.url} src={photo.url} alt="Selected study-area photo preview" onLoad={()=>setPhotoReady(true)} onError={() => {setPhotoReady(false);setPhotoFailed(true);setPhotoError('This image cannot be read. Try a JPG, PNG or WebP file.')}} className="h-32 w-full object-contain" />}
          <figcaption className="flex items-center gap-2 px-3 py-2 text-sm text-lavender" role="status"><Icon name="check" size={16} /><span className="min-w-0 break-all">{photo.name}</span></figcaption>
        </figure>}
        <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif,image/bmp,.jpg,.jpeg,.png,.webp,.heic,.heif" hidden onChange={event => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) selectPhoto(file)
        }} />
        <button type="button" onClick={choose} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#a088ce] bg-[#2d233d] px-2 text-sm font-bold text-lavender hover:bg-[#3b2c51]"><Icon name="camera" size={18} />{photo ? 'Choose a different photo' : 'Choose photo from device'}</button>
        {photoError && <p role="alert" className="mt-2 text-sm text-[#ffa1a8]">{photoError}</p>}
      </div>
      {showConsent && <section role="group" aria-label="Photo privacy consent" className={panel + ' p-4 space-y-3'}><h3 className="font-extrabold">Photo privacy consent</h3><p className="text-sm">Your photo is only used to estimate how crowded the zone is and is deleted right after analysis. Please avoid capturing faces. (PDPA 2010)</p><label className="flex gap-2 text-sm"><input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)}/>I understand and agree</label><button type="button" className={primary} disabled={!agree} onClick={()=>{grant();setShowConsent(false);photoInput.current?.click()}}>Continue</button><button type="button" className={secondary} onClick={()=>setShowConsent(false)}>Cancel</button></section>}
      <p className="text-xs text-muted">Choose a photo of the selected study area. Photo verification runs locally in prototype mode.</p><div className="space-y-1.5"><button type="button" className={secondary + ' w-full disabled:opacity-50 disabled:cursor-not-allowed'} disabled={unavailable||remaining>0} onClick={quickCheckIn}>{remaining>0?<><Icon name="clock" size={16}/> Next check-in in {cooldownLabel(remaining)}</>:'Quick check-in (no photo) · +5 pts'}</button><p className="text-xs text-muted text-center">One quick check-in per hour across all locations.</p>{checkInError&&remaining===0&&<p role="alert" className="text-xs text-[#ffa1a8]">{checkInError}</p>}</div><button className={primary} disabled={!photo||!photoReady||photoFailed||unavailable}><Icon name="spark" size={18} />Analyze &amp; Submit</button>
    </form> : phase === 'loading' ? <div role="status" tabIndex={-1} data-phase-focus className="flex min-h-48 flex-col items-center justify-center gap-3 text-center"><span className="size-10 animate-spin rounded-full border-[3px] border-[#4e3b6c] border-t-lavender" /><p className="font-bold">AI VLM analyzing photo...</p><p className="text-sm text-muted">Simulating a photo verification.</p></div> : <div tabIndex={-1} data-phase-focus><div className="rounded-[18px] border border-[#8271b5] bg-[#35264f] p-4"><span className="mb-3 grid size-10 place-items-center rounded-full " style={{background:result === "Verified" || result === "Check-in" ? "#78e4b1" : "#ffa1a8",color:"#251640"}}><Icon name={result === "Verified" || result === "Check-in" ? "check" : "clock"} /></span><h3 className="font-extrabold">{result}: {zones[zone].name}</h3>{result === 'Verified' ? <><p>~{detected} students detected, {zones[zone].capacity-detected} empty seats.</p><p className="text-lavender font-bold">+20 points earned!</p><p>🔒 Photo deleted after analysis</p></> : result === 'Unverified' ? <p className="text-[#ffa1a8]">Couldn't verify this photo – it doesn't look like {zones[zone].name}. No points awarded.</p> : result === 'Pending' ? <p>AI analysis is busy. Your report is saved as Pending and will be checked soon.</p> : <p>Check-in · +5 pts</p>}</div><button type="button" className={`${primary} mt-4`} onClick={onClose}>Done</button></div>}
  </dialog>
}

export default function App() {
  const [page, setPage] = useState<Page>('home'), [menu, setMenu] = useState(false)
  const [selected, setSelected] = useState<number | null>(null), [submit, setSubmit] = useState<number | null>(null)
  const [spots, setSpots] = useState(initialSpots), [history, setHistory] = useState(initialHistory)
  const [prefs, setPrefs] = useState([true, true])
  const [auth,setAuth] = useState<'login'|'register'|'student'|'staff-login'|'admin'>('login')
  const [name,setName] = useState('Yee Wing')
  const [email,setEmail] = useState(demoEmail)
  const [accounts,setAccounts] = useState<Accounts>(readAccounts)
  useEffect(()=>{writeAccounts(accounts)},[accounts])
  const loginStudent=(mail:string,n:string,created:boolean,account?:Account)=>{
    const saved=account??accounts[mail]
    const records=saved?.history??(mail===demoEmail?initialHistory:[])
    if(account)setAccounts(prev=>({...prev,[mail]:account}))
    setEmail(mail);setName(n);setHistory(records);setConsent(false);setSubscribed([]);setUnread(2);setAlerts(['Student Lounge is now Low – seats available!']);setOutage(false);setAuth('student');setPage('home');setSelected(null);setQuery('');setActiveFilters([]);if(created)setToast('Account created')
  }
  const [query,setQuery] = useState(''), [activeFilters,setActiveFilters] = useState<string[]>([])
  const [outage,setOutage] = useState(false), [consent,setConsent] = useState(false)
  const [subscribed,setSubscribed] = useState<number[]>([]), [trendZone,setTrendZone] = useState(1)
  const [unread,setUnread] = useState(2), [banner,setBanner] = useState(false), [toast,setToast] = useState('')
  const [alerts,setAlerts] = useState(['Student Lounge is now Low – seats available!'])
  useEffect(()=>{if(auth !== 'student' || page !== 'home' || !prefs[0] || closure(0)) return; const id=window.setTimeout(()=>{if(!closure(0))setBanner(true)},5000); return ()=>{window.clearTimeout(id);setBanner(false)}},[auth,page,prefs[0]])
  useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(''),3500);return ()=>window.clearTimeout(id)},[toast])
  const currentTime=malaysiaTime()
  const matches = zones.map((z,i)=>({z,i})).filter(({z,i})=>activeZone(i)&&(z.name+' '+z.floor).toLowerCase().includes(query.toLowerCase().trim()) && activeFilters.every(filter=>filter==='Low crowd'?!closure(i,currentTime)&&(!isLab(i)||spots[i].time>0)&&effectiveLevel(spots[i],currentTime)==='Low'&&(!isLab(i)||currentLabStatus(i,currentTime)==='No scheduled class'):filter==='Computer labs'?isComputerLab(i):filter==='Lecture & meeting rooms'?isLab(i)&&!isComputerLab(i):filter==='No scheduled class'?isLab(i)&&currentLabStatus(i,currentTime)==='No scheduled class':zoneAmenities(i).includes(filter==='Has power sockets'?'Sockets':filter))).map(x=>x.i)
  const filterSelected=(f:string)=>f==='All'?activeFilters.length===0:activeFilters.includes(f)
  const toggleFilter=(f:string)=>{setActiveFilters(prev=>f==='All'?[]:prev.includes(f)?prev.filter(v=>v!==f):[...prev,f]);setSelected(null)}
  const openPrompt=()=>{setBanner(false);if(closure(2)){setToast('Campus is closed.');return}setSubmit(2);setUnread(n=>Math.max(0,n-1))}
  const logout=()=>{setAuth('login');setConsent(false);setOutage(false);setSubmit(null);setMenu(false);setPage('home');setToast('');setSubscribed([])}
  const [now, setNow] = useState(() => new Date())
  const content = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const detail = useRef<HTMLDivElement>(null)
  useEffect(() => { const id = window.setInterval(() => setNow(new Date()), 30_000); return () => window.clearInterval(id) }, [])
  useEffect(() => { content.current?.scrollTo(0, 0) }, [page])
  const points = accountPoints(history,email)
  const ranking = [...students,...(email!==demoEmail&&!accounts[demoEmail]?[{...me,points:230,self:false}]:[]),...Object.entries(accounts).filter(([mail])=>mail!==email).map(([mail,a])=>({name:a.name,initials:initialsFor(a.name),color:me.color,points:accountPoints(a.history,mail),self:false})), { ...me, name, initials:initialsFor(name),points, self: true }].sort((a,b) => b.points - a.points)
  const navigate = (next: Page) => { setPage(next); setMenu(false); setSelected(null); content.current?.scrollTo(0, 0) }
  const select = (i: number) => {
    setSelected(i)
    window.requestAnimationFrame(() => detail.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
  }
  const commit = (update: Update):boolean => {
    if(closure(update.zone)||(isLab(update.zone)&&currentLabStatus(update.zone)==='In class')){setToast('This location is currently unavailable.');return false}
    // Re-read persisted records before awarding points, including across tabs.
    const stored=readAccounts()
    const saved=stored[email]?.history??[]
    const latest=history.slice()
    for(const row of saved){if(!latest.some(u=>u.time===row.time&&u.zone===row.zone&&u.result===row.result))latest.push(row)}
    latest.sort((a,b)=>b.time-a.time)
    if(update.result==='Check-in'&&nextQuickCheckInAt(latest)>Date.now()){setHistory(latest);return false}
    if (verified(update) || update.result === 'Check-in') { setSpots(prev => prev.map((s, i) => i === update.zone ? update : s)); if(update.level==='Low' && spots[update.zone].level!=='Low' && subscribed.includes(update.zone)){setAlerts(prev=>[zones[update.zone].name+' is now Low – seats available!',...prev]);setUnread(n=>n+1)} }
    const next=[{...update,contributor:email},...latest];setHistory(next)
    const updated={...accounts,...stored,[email]:{...(stored[email]??accounts[email]??{name,verifier:'',salt:''}),history:next}}
    writeAccounts(updated);setAccounts(updated);return true
  }
  const titles: Record<Exclude<Page,'home'>,[string, string]> = {
    map: ['FSKTM Map', 'Tap a spot to see how busy it is.'], leaderboard: ['Leaderboard', 'Campus contributors ranked by points.'],
    badges: ['Badges & Achievements', 'Earn badges by sharing updates.'], history: ['Your Update History', 'Your campus check-ins and reports.'],
    settings: ['Profile & Settings', 'Your student profile and preferences.'], notifications:['Notifications','Campus updates and availability alerts.'], trends:[zones[trendZone].name+' Trends','Typical crowd levels'],
  }
  const openCount = spots.filter(s => publicZone(s.zone)&&!closure(s.zone)&&effectiveLevel(s)==='Low').length
  const publicCount=zones.filter((_,i)=>publicZone(i)).length
  const scheduledCount=zones.filter((_,i)=>activeZone(i)&&isLab(i)).length
  let body: ReactNode
  if (page === 'home') {
    body = <>
      <div className="mb-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-extrabold tracking-[.19em] text-lavender uppercase">UM · FCSIT</p><span className="inline-flex items-center gap-1.5 rounded-full border border-[#3e534b] bg-[#1b2b25] px-2.5 py-1 text-xs font-bold text-[#9bf1c1]"><span className="size-1.5 rounded-full bg-current shadow-[0_0_7px_currentColor]" />{closure(0)?`Campus closed · ${closure(0)}`:"Live campus"}</span></div>
        <h1 className="text-[clamp(27px,8.5vw,35px)] leading-[1.13] font-extrabold tracking-[-.045em]">Welcome, <span className="text-lavender">{name}.</span></h1>
        <button onClick={() => setSubmit(defaultZone)} className="mt-2 inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-[#594136] bg-[#2a211e] px-2.5 text-left text-sm leading-tight font-semibold text-[#ffd098]"><Icon name="bolt" size={15} />Update now to stay on the leaderboard!</button>
      </div>
      <section aria-labelledby="map-heading">
        <div className="mb-2 flex items-end justify-between gap-2"><div><h2 id="map-heading" className="text-xl leading-tight font-extrabold tracking-tight">Find a study spot</h2><p className="mt-1 text-sm text-muted">{openCount} of {publicCount} study spots have low crowds · {scheduledCount} labs & rooms</p></div><button onClick={() => navigate('map')} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl px-1 text-sm font-bold text-lavender hover:bg-panel">Full map <Icon name="expand" size={16} /></button></div>
        <div className="overflow-hidden rounded-[19px] border border-[#534664]"><CampusMap spots={spots} selected={selected} onSelect={i => { navigate('map'); select(i) }} /><Legend /></div>
      </section>
      <button className={`${primary} mt-4 justify-between`} onClick={() => setSubmit(defaultZone)}><span className="flex items-center gap-2"><Icon name="plus" size={20} />Submit Update</span><Icon name="arrow" size={19} /></button>
      <section className="mt-5" aria-labelledby="quick-heading"><h2 id="quick-heading" className="mb-2 text-base font-extrabold">Quick actions</h2><div className="grid grid-cols-4 gap-1.5">{quick.map(q => <button key={q.id} aria-label={q.action} onClick={() => navigate(q.id)} className="group flex min-h-[74px] min-w-0 flex-col items-center justify-center gap-1.5 rounded-[14px] border border-edge bg-panel p-1 text-center text-sm leading-tight font-bold text-muted transition-colors hover:bg-[#312643]"><span className="grid size-8 place-items-center rounded-[10px] bg-[#332749] text-lavender group-hover:bg-[#44325e]"><Icon name={q.icon} size={18} /></span>{q.text}</button>)}</div></section>
    </>
  } else {
    body = <><PageTitle title={titles[page][0]} subtitle={titles[page][1]} goBack={() => { if(page==='trends'){navigate('map');select(trendZone)}else navigate('home') }} />
      {page === 'map' && <><input aria-label="Search study spots" placeholder="Search study spots" className={field} value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}}/><p className="mt-3 text-xs text-muted">Select multiple characteristics · matches all selected filters</p><div className="my-3 flex flex-wrap gap-2">{filters.map(f=><button key={f} aria-pressed={filterSelected(f)} className={secondary+(filterSelected(f)?' !bg-[#5b3fa8] !text-white':'')} onClick={()=>toggleFilter(f)}>{f}</button>)}</div><div className="overflow-hidden rounded-[19px] border border-[#534664]"><CampusMap spots={spots} selected={selected} onSelect={select} full matches={matches} /><Legend /></div><div ref={detail} className="mt-3">{selected === null ? <div className={`${panel} flex items-center gap-3 p-4 text-sm text-muted`}><Icon name="pin" size={19} />Choose a study spot or select a block.</div> : <SpotDetail spot={spots[selected]} close={() => setSelected(null)} open={() => setSubmit(selected)} trends={()=>{setTrendZone(selected);navigate('trends')}} subscribed={subscribed.includes(selected)} toggle={()=>{const on=!subscribed.includes(selected);setSubscribed(prev=>on?[...prev,selected]:prev.filter(i=>i!==selected));if(on)setToast("You'll be alerted when "+zones[selected].name+" is free")}} />}</div><h2 className="mt-4 mb-1 font-bold">Matching study spots ({matches.length})</h2>{matches.length===0 && <p className="text-muted">No matching study spots.</p>}{matches.map(i=><button key={i} className={panel+' mb-2 w-full p-3 text-left'} onClick={()=>select(i)}><b>{zones[i].name}</b><div className="mt-2 flex min-h-8 items-center justify-between gap-2"><SpotBadge spot={spots[i]}/>{!closure(i)&&<span className="shrink-0 text-right text-sm font-semibold tabular-nums">{freeSeats(spots[i])===null?'—':freeSeats(spots[i])} seats free</span>}</div></button>)}</>}
      {page === 'leaderboard' && <Leaderboard ranking={ranking} />}
      {page === 'badges' && <Badges history={history} points={points} />}
      {page === 'history' && <History history={history} />}
      {page === 'settings' && <><Settings name={name} points={points} count={history.filter(verified).length} prefs={prefs} toggle={i => setPrefs(prev => prev.map((v, j) => i === j ? !v : v))} /><details className={panel+' mt-4 p-3'}><summary className="text-sm font-bold">Advanced settings</summary><label className="mt-3 flex gap-2"><input type="checkbox" checked={outage} onChange={e=>setOutage(e.target.checked)}/>Simulate AI outage</label></details><button className={primary+' mt-5'} onClick={logout}>Log out</button></>}{page === 'notifications' && <div className="space-y-3"><button className={panel+' p-4 text-left w-full'} onClick={openPrompt}>Logtech Room hasn't been updated in 30 mins. Are you nearby? Tap to update.</button>{alerts.map((a,i)=><button key={i} className={panel+' p-4 w-full text-left'} onClick={()=>{navigate('map');select(Math.max(0,zones.findIndex(z=>a.startsWith(z.name))))}}>{a}</button>)}</div>}{page === 'trends' && <Trends zone={trendZone}/>}
    </>
  }
  return <div className="grid min-h-dvh place-items-center bg-[#101015] sm:bg-[radial-gradient(ellipse_at_50%_38%,#272036_0%,#15131d_43%,#0f0f14_77%)] sm:px-4 sm:py-5">
    <div className="relative flex h-dvh w-full max-w-[440px] flex-col overflow-hidden bg-base text-ink sm:h-[min(880px,calc(100dvh-40px))] sm:min-h-[550px] sm:rounded-[46px] sm:border-[6px] sm:border-[#34313d] sm:shadow-[0_0_0_1px_#4a4555,0_24px_85px_#0009]">
      <div aria-hidden="true" className="relative h-[max(48px,env(safe-area-inset-top))] shrink-0 text-ink">
        <span className="absolute top-[15px] left-6 text-sm font-extrabold tabular-nums">{now.getHours() % 12 || 12}:{String(now.getMinutes()).padStart(2, '0')}</span>
        <span className="absolute top-[8px] left-1/2 h-[29px] w-[104px] -translate-x-1/2 rounded-full bg-[#050506]"><span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-[#161522] ring-1 ring-[#221e30]" /></span>
        <svg viewBox="0 0 58 15" className="absolute top-[17px] right-5 h-[15px] w-[56px]" fill="currentColor"><path d="M1 10h2v4H1zm4-2h2v6H5zm4-2h2v8H9zm4-3h2v11h-2z"/><path d="M21 6q6-6 12 0m-10 3q4-4 8 0m-6 3q2-2 4 0" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><rect x="37" y="4" width="17" height="9" rx="2" fill="none" stroke="currentColor"/><rect x="39" y="6" width="13" height="5" rx="1"/><path d="M55 6h2v5h-2z"/></svg>
      </div>
      {auth==="student" ? <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-edge bg-base px-4 pb-2.5 sm:px-5" onKeyDown={event => { if (event.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus() } }}>
        <button onClick={() => navigate('home')} aria-label="SpotFSKTM home" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl text-left">
          <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-lavender text-[#342153]"><Icon name="pin" size={22} /></span><span className="truncate text-xl font-extrabold tracking-tight">Spot<span className="text-lavender">FSKTM</span></span>
        </button>
        <div className="flex gap-2"><button className={iconButton+" relative"} aria-label="Notifications" onClick={()=>{navigate("notifications");setUnread(0)}}><Icon name="bell" size={19}/>{unread>0 && <span className="absolute -top-1 -right-1 rounded-full bg-[#ffa1a8] px-1 text-xs text-black">{unread}</span>}</button><button className={iconButton} aria-label="Profile and settings" onClick={() => navigate('settings')}><Icon name="user" size={19} /></button><button ref={menuButton} className={iconButton} aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu(v => !v)}><Icon name={menu ? 'close' : 'menu'} size={20} /></button></div>
        {menu && <nav id="site-nav" aria-label="Main navigation" className="absolute top-full right-3 left-3 mt-2 space-y-1 rounded-[18px] border border-[#665483] bg-[#242031] p-2 shadow-2xl">{routes.map(r => <button key={r.id} aria-current={page === r.id ? 'page' : undefined} onClick={() => navigate(r.id)} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold hover:bg-[#3e3154] ${page === r.id ? 'bg-[#3e3154] text-lavender' : 'text-ink'}`}><Icon name={r.icon} size={18} /><span className="flex-1">{r.label}</span><Icon name="chevron" size={15} /></button>)}</nav>}
      </header> : <header className="flex items-center gap-2 px-5 pb-3 border-b border-edge"><span className="grid size-9 place-items-center rounded-xl bg-lavender text-[#342153]"><Icon name="pin"/></span><b className="text-xl">Spot<span className="text-lavender">FSKTM</span></b>{auth==="admin" && <span className="ml-auto rounded-full bg-[#49366b] px-3 py-1 text-xs font-bold">Admin</span>}</header>}
      {menu && <div className="absolute inset-0 z-10 bg-black/50" onClick={() => { setMenu(false); menuButton.current?.focus() }} aria-hidden="true" />}
      {banner && auth==='student' && page==='home' && !closure(0) && <div className="absolute top-24 left-3 right-3 z-30 rounded-xl bg-[#49366b] p-3 shadow-xl" role="status" style={{animation:'spot-slide .25s ease-out'}}><style>{'@keyframes spot-slide{from{transform:translateY(-40px);opacity:0}to{transform:translateY(0);opacity:1}}'}</style><p className="text-sm">Logtech Room hasn't been updated in 30 mins. Are you nearby?</p><div className="mt-2 flex gap-2"><button className={secondary} onClick={openPrompt}>Update</button><button className={secondary} onClick={()=>setBanner(false)}>Dismiss</button></div></div>}
      {toast && <div role="status" className="absolute bottom-8 left-3 right-3 z-40 rounded-xl bg-[#49366b] p-3 text-center shadow-xl">{toast}</div>}
      <main ref={content} className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:none] px-4 pt-4 pb-4 sm:px-5">{auth==='student' ? body : auth==='admin' ? <Admin history={[...(accounts[demoEmail]?.history??initialHistory).map(u=>({...u,contributor:demoEmail})),...Object.entries(accounts).filter(([mail])=>mail!==demoEmail).flatMap(([mail,a])=>a.history.map(u=>({...u,contributor:mail})))]} logout={logout} notify={setToast}/> : auth==='staff-login'?<StaffLogin back={()=>setAuth('login')} success={()=>setAuth('admin')}/>:<Auth register={auth==='register'} change={()=>setAuth(auth==='register'?'login':'register')} staff={()=>setAuth('staff-login')} accounts={accounts} success={loginStudent}/>}</main>
      <div aria-hidden="true" className="grid min-h-[19px] shrink-0 place-items-center pb-[env(safe-area-inset-bottom)]"><span className="h-1 w-[112px] rounded-full bg-[#77717f]" /></div>
      {submit !== null && <SubmitDialog initialZone={submit} initialLevel={spots[submit].level} onClose={() => setSubmit(null)} onCommit={commit} outage={outage} consent={consent} grant={()=>setConsent(true)} nextCheckInAt={nextQuickCheckInAt(history)} />}
    </div>
  </div>
}

function Auth({register,change,staff,success,accounts}:{register:boolean;change:()=>void;staff:()=>void;accounts:Accounts;success:(mail:string,name:string,created:boolean,account?:Account)=>void}){
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[confirm,setConfirm]=useState(''),[show,setShow]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const submit=async(e:FormEvent)=>{e.preventDefault();if(busy)return;setError('');const mail=email.trim().toLowerCase();if(!/^[^@\s]+@siswa\.um\.edu\.my$/.test(mail)){setError(register?'Use your Siswamail email':'Invalid email or password');return}if(register&&(mail===demoEmail||accounts[mail])){setError('Email already registered');return}if(register&&(!name.trim()||!password||password!==confirm)){setError('Enter your name and matching passwords');return}setBusy(true);try{if(register){const salt=crypto.randomUUID(),verifier=await passwordVerifier(password,salt);success(mail,name.trim(),true,{name:name.trim(),salt,verifier,history:[]})}else if(mail===demoEmail&&password==='Spot@1234'){success(mail,'Yee Wing',false)}else{const account=accounts[mail];if(!account||!account.verifier||await passwordVerifier(password,account.salt)!==account.verifier){setError('Invalid email or password');return}success(mail,account.name,false)}}catch{setError('Account storage or verification unavailable. Use localhost or HTTPS.')}finally{setBusy(false)}}
 return <section className="pt-8"><h1 className="text-3xl font-extrabold">{register?'Create account':'Welcome back'}</h1><p className="text-muted mt-2">Find your next study spot at FCSIT.</p><form className={panel+' mt-6 p-4 space-y-4'} onSubmit={submit} noValidate>{register&&<label className="block text-sm font-bold">Full name<input className={field} value={name} onChange={e=>setName(e.target.value)} required/></label>}<label className="block text-sm font-bold">Siswamail email<input type="email" className={field} placeholder="name@siswa.um.edu.my" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label className="block text-sm font-bold">SpotFSKTM password<input type={show?'text':'password'} className={field} value={password} onChange={e=>setPassword(e.target.value)} required/></label><button type="button" className={secondary} onClick={()=>setShow(v=>!v)}>{show?'Hide':'Show'} password</button>{register&&<label className="block text-sm font-bold">Confirm password<input className={field} type={show?'text':'password'} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>}{error&&<p role="alert" className="text-[#ffa1a8] text-sm">{error}</p>}<button className={primary} disabled={busy}>{busy?'Please wait…':register?'Register':'Log in'}</button></form><button disabled={busy} className={secondary+' mt-4 w-full'} onClick={()=>{setError('');setPassword('');setConfirm('');change()}}>{register?'Back to log in':'Create account'}</button>{!register&&<button disabled={busy} className={secondary+' mt-3 w-full'} onClick={staff}>Staff login</button>}</section>
}
function StaffLogin({back,success}:{back:()=>void;success:()=>void}){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[show,setShow]=useState(false),[error,setError]=useState('')
 const submit=(e:FormEvent)=>{e.preventDefault();if(email.trim().toLowerCase()==='staff-demo@spotfsktm.example'&&password==='Staff@1234'){success()}else setError('Invalid staff email or password')}
 return <section className="pt-8"><PageTitle title="Staff login" subtitle="FCSIT Management portal" goBack={back}/><form onSubmit={submit} noValidate className={panel+' p-4 space-y-4'}><label className="block text-sm font-bold">Staff email<input className={field} type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="Staff email"/></label><label className="block text-sm font-bold">SpotFSKTM password<input className={field} type={show?'text':'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button type="button" className={secondary} onClick={()=>setShow(v=>!v)}>{show?'Hide':'Show'} password</button>{error&&<p role="alert" className="text-[#ffa1a8] text-sm">{error}</p>}<button className={primary}>Log in as staff</button></form><button className={secondary+' mt-3 w-full'} onClick={back}>Back to student login</button></section>
}
function Trends({zone}:{zone:number}){
 const [day,setDay]=useState(0);const hours=Array.from({length:closesAt(zone)-8},(_,i)=>8+i)
 const values=hours.map(h=>predictedCrowd(zone,day,h))
 const fmt=(h:number)=>String(h).padStart(2,'0')+':00'
 const best=hours[values.indexOf(Math.min(...values))],peak=hours[values.indexOf(Math.max(...values))]
 return <section className="space-y-4"><div className="flex gap-1">{['Mon','Tue','Wed','Thu','Fri'].map((d,i)=><button key={d} aria-pressed={i===day} className={secondary+(i===day?' !bg-[#5b3fa8] !text-white':'')} onClick={()=>setDay(i)}>{d}</button>)}</div><div className={panel+' p-4'}><h2 className="font-bold">Average crowd level</h2><div className="mt-4 flex h-40 items-end gap-1">{values.map((v,i)=><div key={i} title={hours[i]+':00 · '+v+'%'} className="flex-1 rounded-t" style={{height:v+'%',background:colors[v<40?'Low':v<75?'Moderate':'Crowded']}}/>)}</div><div className="flex justify-between text-xs text-muted"><span>8am</span><span>12pm</span><span>3pm</span><span>{closesAt(zone)===17?'5pm':'6pm'}</span></div><Legend/></div><div className={panel+' p-4'}>{holidayDates.has(weekDate(day))?<b>Closed · Public holiday</b>:<><b className="text-[#78e4b1]">Best time to study: {fmt(best)}–{fmt(best+1)}</b><p className="mt-2 text-[#ffd080]">Peak: {fmt(peak)}–{fmt(peak+1)}</p>{day===4&&<p className="mt-2 text-sm text-muted">Friday is typically quieter.</p>}</>}</div><p className="text-xs text-muted">Historical occupancy estimates.</p></section>
}
function makeMetrics(rows:Update[],occupancy:Record<Level,number>,localHour:(time:number)=>number) {
  const observed=rows.filter(u=>!u.result||u.result==='Verified'||u.result==='Check-in')
  const verifiedCount=observed.filter(u=>u.result!=='Check-in').length
  const checkIns=observed.length-verifiedCount
  const pending=rows.filter(u=>u.result==='Pending').length
  const unverified=rows.filter(u=>u.result==='Unverified').length
  const average=observed.length?Math.round(observed.reduce((sum,u)=>sum+occupancy[u.level],0)/observed.length):null
  const buckets=new Map<number,{total:number;count:number}>()
  for(const u of observed){const h=localHour(u.time),b=buckets.get(h)||{total:0,count:0};b.total+=occupancy[u.level];b.count++;buckets.set(h,b)}
  const ranked=[...buckets.entries()].sort((a,b)=>b[1].total/b[1].count-a[1].total/a[1].count||b[1].count-a[1].count||a[0]-b[0])
  const peak=ranked.length?ranked[0][0]:null
  const counts=new Map<string,number>()
  for(const u of observed){const key=u.contributor||'anonymous';counts.set(key,(counts.get(key)||0)+1)}
  const mostActive=counts.size?Math.max(...counts.values()):0
  return {total:rows.length,verifiedCount,checkIns,pending,unverified,average,peak,contributors:counts.size,mostActive,topContributors:mostActive?[...counts.values()].filter(v=>v===mostActive).length:0}
}
type Metrics=ReturnType<typeof makeMetrics>
type ReportData={from:string;to:string;scope:string;generated:string;summary:Metrics;zones:(Metrics&{name:string;zone:number})[]}
const mytDate=(offsetDays=0)=>new Date(Date.now()+8*3600000-offsetDays*86400000).toISOString().slice(0,10)
const mytHour=(time:number)=>new Date(time+8*3600000).getUTCHours()
const peakLabel=(hour:number|null)=>hour===null?'N/A':String(hour).padStart(2,'0')+':00–'+String((hour+1)%24).padStart(2,'0')+':00'
function createReport(history:Update[],from:string,to:string,zone:number):ReportData{
 const start=Date.parse(from+'T00:00:00+08:00'),end=Date.parse(to+'T00:00:00+08:00')+86400000
 const indices=zones.map((_,i)=>i).filter(i=>activeZone(i)&&(zone===-1||i===zone))
 const rows=history.filter(u=>u.time>=start&&u.time<end&&indices.includes(u.zone))
 return {from,to,scope:zone===-1?'All active locations':zones[zone].name,generated:new Date(Date.now()+8*3600000).toISOString().slice(0,16).replace('T',' '),summary:makeMetrics(rows,occupancy,mytHour),zones:indices.map(i=>({zone:i,name:zones[i].name,...makeMetrics(rows.filter(u=>u.zone===i),occupancy,mytHour)}))}
}
function makeReportPdf(report:ReportData,peakLabel:(hour:number|null)=>string) {
  const esc=(x:unknown)=>String(x).replace(/[^ -~]/g,'-').replaceAll('\\','\\\\').replaceAll('(','\\(').replaceAll(')','\\)')
  const objects=['','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>']
  const pageIds:number[]=[]
  const perPage=18, pageCount=Math.max(1,Math.ceil(report.zones.length/perPage))
  for(let p=0;p<pageCount;p++){
    const commands:string[]=[]
    const txt=(x:number,y:number,value:unknown,size=10,bold=false,ink='0.12 0.10 0.19')=>commands.push(ink+' rg BT /'+(bold?'F2':'F1')+' '+size+' Tf 1 0 0 1 '+x+' '+y+' Tm ('+esc(value)+') Tj ET')
    const fill=(x:number,y:number,w:number,h:number,color:string)=>commands.push(color+' rg '+x+' '+y+' '+w+' '+h+' re f')
    fill(0,746,595,96,'0.20 0.14 0.34')
    txt(40,806,'SpotFSKTM',22,true,'1 1 1')
    txt(40,781,'FCSIT MANAGEMENT | STUDY SPACE REPORT',12,true,'1 1 1')
    txt(40,761,report.from+' to '+report.to+'  |  MYT (UTC+8)',10,false,'0.89 0.85 0.97')
    txt(40,719,'Scope: '+report.scope,11,true)
    const m=report.summary
    txt(40,694,'Total updates: '+m.total,11,true)
    txt(226,694,'Verified: '+m.verifiedCount,11,true)
    txt(410,694,'Check-ins: '+m.checkIns,11,true)
    txt(40,673,'Pending: '+m.pending,10)
    txt(226,673,'Unverified: '+m.unverified,10)
    txt(410,673,'Contributors: '+m.contributors,10)
    txt(40,652,'Average occupancy: '+(m.average===null?'N/A':m.average+'%'),10)
    txt(310,652,'Peak observed hour: '+peakLabel(m.peak),10)
    txt(40,631,'Top contributors: '+m.topContributors+'  |  '+m.mostActive+' accepted updates each',10)
    fill(40,594,515,25,'0.91 0.88 0.96')
    txt(48,603,'Location',10,true);txt(261,603,'Updates',10,true);txt(321,603,'Verified',10,true);txt(382,603,'Avg. occ.',10,true);txt(452,603,'Peak (MYT)',10,true)
    const pageRows=report.zones.slice(p*perPage,(p+1)*perPage)
    pageRows.forEach((r,i)=>{
      const y=574-i*23
      if(i%2===0)fill(40,y-7,515,23,'0.97 0.96 0.98')
      txt(48,y,r.name.length>34?r.name.slice(0,31)+'...':r.name,10)
      txt(269,y,r.total,10);txt(333,y,r.verifiedCount,10);txt(390,y,r.average===null?'N/A':r.average+'%',10);txt(452,y,peakLabel(r.peak),10)
    })
    if(!pageRows.length)txt(48,574,'No matching locations.',11)
    txt(40,114,'Occupancy is estimated from verified reports and check-ins (Low 30%, Moderate 60%, Crowded 90%).',9)
    txt(40,98,'Peak = hour with highest mean recorded occupancy. N/A indicates no accepted updates.',9)
    txt(40,82,'Report scope: active locations and records stored on this device.',9)
    fill(40,65,515,1,'0.82 0.78 0.88')
    txt(40,46,'Generated '+report.generated+' MYT',9)
    txt(480,46,'Page '+(p+1)+' / '+pageCount,9)
    const stream=commands.join('\n')
    const pageId=objects.length+1
    pageIds.push(pageId)
    objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(pageId+1)+' 0 R >>')
    objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream')
  }
  objects[0]='<< /Type /Catalog /Pages 2 0 R >>'
  objects[1]='<< /Type /Pages /Kids ['+pageIds.map(i=>i+' 0 R').join(' ')+'] /Count '+pageIds.length+' >>'
  let pdf='%PDF-1.4\n'
  const offsets=[0]
  objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'})
  const xref=pdf.length
  pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n'
  return pdf
}
function downloadReport(content:string,type:string,name:string,notify:(s:string)=>void){
 try{const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);notify('Report downloaded')}catch{notify('Unable to download report. Please try again.')}
}
function reportCsv(report:ReportData){
 const escape=(v:unknown)=>'"'+String(v??'N/A').replaceAll('"','""')+'"'
 const cols=['From (MYT)','To (MYT)','Location','Total updates','Verified','Check-ins','Pending','Unverified','Average occupancy (%)','Peak observed hour (MYT)','Active contributors','Most active contributor updates','Top contributors count']
 const values=(name:string,m:Metrics)=>[report.from,report.to,name,m.total,m.verifiedCount,m.checkIns,m.pending,m.unverified,m.average,peakLabel(m.peak),m.contributors,m.mostActive,m.topContributors]
 return '\uFEFF'+[cols,values('TOTAL',report.summary),...report.zones.map(r=>values(r.name,r))].map(row=>row.map(escape).join(',')).join('\r\n')
}
function Admin({history,logout,notify}:{history:Update[];logout:()=>void;notify:(s:string)=>void}){
 const [from,setFrom]=useState(mytDate(6)),[to,setTo]=useState(mytDate()),[zone,setZone]=useState(-1),[report,setReport]=useState<ReportData|null>(null),[error,setError]=useState('')
 const m=report?.summary
 const filename=report?'SpotFSKTM-report-'+report.from+'-to-'+report.to:'SpotFSKTM-report'
 const generate=(e:FormEvent)=>{e.preventDefault();if(!from||!to||from>to||to>mytDate()){setError('Choose a valid date range ending today or earlier.');return}setError('');setReport(createReport(history,from,to,zone))}
 return <section className="space-y-4">
  <div><p className="text-xs font-extrabold tracking-widest uppercase text-lavender">Administration</p><h1 className="mt-1 text-2xl font-extrabold">FCSIT Management</h1><p className="mt-1 text-sm text-muted">Study space usage and contribution reports</p></div>
  <form className={panel+' p-4 space-y-3'} onSubmit={generate}>
   <h2 className="font-extrabold">Report filters</h2>
   <label className="block text-sm font-bold">From<input type="date" max={mytDate()} className={field} value={from} onChange={e=>setFrom(e.target.value)} required/></label>
   <label className="block text-sm font-bold">To<input type="date" min={from} max={mytDate()} className={field} value={to} onChange={e=>setTo(e.target.value)} required/></label>
   <label className="block text-sm font-bold">Location<select className={field} value={zone} onChange={e=>setZone(Number(e.target.value))}><option value={-1}>All locations</option>{zones.map((z,i)=>activeZone(i)?<option key={i} value={i}>{z.name}</option>:null)}</select></label>
   {error&&<p role="alert" className="text-[#ffa1a8]">{error}</p>}<button className={primary}>Generate report</button>
  </form>
  {report&&m&&<div className={panel+' p-4 space-y-5'}>
   <div><h2 className="text-lg font-extrabold">Study space report</h2><p className="text-sm text-muted">{report.from} – {report.to} · {report.scope}</p></div>
   <div className="grid grid-cols-2 gap-2">{[[m.total,'Total updates'],[m.verifiedCount,'Verified uploads'],[m.checkIns,'Quick check-ins'],[m.contributors,'Active contributors']].map(([v,label])=><div key={label} className="rounded-xl bg-[#2b233a] p-3"><p className="text-xl font-extrabold text-lavender">{v}</p><p className="text-xs text-muted">{label}</p></div>)}</div>
   <div className="flex justify-between text-sm"><span>Pending <b>{m.pending}</b></span><span>Unverified <b>{m.unverified}</b></span></div>
   {m.total===0&&<p className="rounded-xl bg-base p-3 text-sm text-muted">No updates during the selected period.</p>}
   <div><h3 className="font-extrabold">Average occupancy per location</h3><p className="mb-3 text-xs text-muted">Based on accepted crowd reports and check-ins.</p><div className="space-y-3">{report.zones.map(r=><div key={r.zone}><div className="flex justify-between gap-2 text-sm"><span>{r.name}</span><b className="shrink-0">{r.average===null?'N/A':r.average+'%'}</b></div><div className="mt-1 h-2.5 bg-base rounded-full overflow-hidden"><div className="h-full rounded-full bg-lavender" style={{width:(r.average??0)+'%'}}/></div></div>)}</div></div>
   <div><h3 className="mb-2 font-extrabold">Peak observed hours (MYT)</h3><table className="w-full text-xs"><thead><tr className="border-b border-edge text-muted"><th className="py-2 text-left">Location</th><th className="py-2 text-right">Peak</th></tr></thead><tbody>{report.zones.map(r=><tr key={r.zone} className="border-b border-edge"><td className="py-2 pr-2">{r.name}</td><td className="py-2 text-right whitespace-nowrap">{peakLabel(r.peak)}</td></tr>)}</tbody></table><p className="mt-2 text-xs text-muted">N/A means no accepted observations.</p></div>
   <div className="rounded-xl bg-[#2b233a] p-3 text-sm"><h3 className="mb-2 font-extrabold">Contribution activity</h3><p>Most active contributors: <b>{m.topContributors}</b></p><p>Highest accepted updates per contributor: <b>{m.mostActive}</b></p><p>Overall average occupancy: <b>{m.average===null?'N/A':m.average+'%'}</b></p></div>
   <div className="grid grid-cols-2 gap-2"><button className={primary} onClick={()=>downloadReport(makeReportPdf(report,peakLabel),'application/pdf',filename+'.pdf',notify)}>Download PDF</button><button className={secondary} onClick={()=>downloadReport(reportCsv(report),'text/csv;charset=utf-8',filename+'.csv',notify)}>Export CSV</button></div>
  </div>}
  <button className={secondary+' w-full'} onClick={logout}>Log out</button>
 </section>
}
