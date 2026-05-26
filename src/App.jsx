import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ClipboardList,
  Clock3,
  Download,
  Globe2,
  Map,
  MapPin,
  Navigation,
  Plane,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  WalletCards,
  X,
} from 'lucide-react'
import './App.css'

const destinationProfiles = {
  paris: {
    city: '巴黎',
    country: '法國',
    route: '台北 → 巴黎',
    weather: '18-24 C',
    emergency: '112',
    currency: 'EUR',
    dailyBudget: { 節省: 85, 均衡: 160, 舒適: 280 },
    tags: ['藝術', '咖啡館', '博物館', '散步', '美食'],
    coords: { x: 42, y: 36 },
    entry: {
      visa: '申根區短期停留常見規則為 90/180 天；是否免簽依護照國籍而定。',
      passport: '建議護照效期至少覆蓋旅程，並保留 6 個月以上緩衝。',
      arrival: '建議準備回程機票、住宿資訊、旅遊保險與財力證明。',
      customs: '現金、高價物品、食品、藥品與商業樣品需確認申報規則。',
      health: '建議準備旅遊醫療保險、常用藥與英文處方。',
    },
    pools: {
      藝術: ['羅浮宮預約參觀', '奧塞美術館', '橘園美術館'],
      咖啡館: ['瑪黑區咖啡散步', '左岸咖啡館下午茶'],
      博物館: ['龐畢度中心', '巴黎地下墓穴'],
      散步: ['塞納河左岸路線', '蒙馬特街區散步'],
      美食: ['法式小酒館晚餐', '市場早午餐'],
    },
  },
  tokyo: {
    city: '東京',
    country: '日本',
    route: '台北 → 東京',
    weather: '20-26 C',
    emergency: '110 / 119',
    currency: 'JPY',
    dailyBudget: { 節省: 9000, 均衡: 18000, 舒適: 32000 },
    tags: ['美食', '購物', '電車', '文化', '夜景'],
    coords: { x: 78, y: 43 },
    entry: {
      visa: '短期觀光是否免簽依護照國籍而定；請確認停留天數與入境目的。',
      passport: '護照需有效且資料清楚；若轉機或多國旅行請確認下一站要求。',
      arrival: '建議先整理住宿地址、回程機票與入境申報資料。',
      customs: '食品、動植物、藥品、免稅品與大額現金有申報限制。',
      health: '攜帶處方藥建議保留處方或醫師證明。',
    },
    pools: {
      美食: ['築地場外市場早餐', '新宿居酒屋晚餐', '清澄白河咖啡散步'],
      購物: ['澀谷與原宿購物', '銀座百貨巡禮'],
      電車: ['山手線城市串聯', '江之電一日小旅行'],
      文化: ['淺草寺與合羽橋', '上野博物館區'],
      夜景: ['澀谷 Sky 夜景', '東京鐵塔夜間路線'],
    },
  },
  newyork: {
    city: '紐約',
    country: '美國',
    route: '台北 → 紐約',
    weather: '15-23 C',
    emergency: '911',
    currency: 'USD',
    dailyBudget: { 節省: 120, 均衡: 230, 舒適: 420 },
    tags: ['展覽', '百老匯', '公園', '都會', '美食'],
    coords: { x: 24, y: 41 },
    entry: {
      visa: '可能需要簽證或 ESTA 類電子旅行授權；依護照國籍與旅行目的判斷。',
      passport: '確認護照晶片、效期、姓名拼寫與機票資料一致。',
      arrival: '建議準備住宿地址、回程或續程資料、旅程目的與財力證明。',
      customs: '食品、農產品、現金與商業樣品需特別確認申報要求。',
      health: '醫療費較高，建議提高旅平險與醫療額度。',
    },
    pools: {
      展覽: ['MoMA 與中城步行', '大都會博物館半日'],
      百老匯: ['百老匯晚場', '時代廣場票亭查票'],
      公園: ['中央公園散步', 'High Line 與 Chelsea Market'],
      都會: ['SoHo 與 Nolita 逛街', '布魯克林橋日落'],
      美食: ['經典熟食店午餐', '西村晚餐路線'],
    },
  },
  bangkok: {
    city: '曼谷',
    country: '泰國',
    route: '台北 → 曼谷',
    weather: '28-34 C',
    emergency: '191 / 1669',
    currency: 'THB',
    dailyBudget: { 節省: 1600, 均衡: 3200, 舒適: 6500 },
    tags: ['寺廟', '夜市', '河岸', '按摩', '美食'],
    coords: { x: 70, y: 62 },
    entry: {
      visa: '短期停留是否免簽或落地簽依護照國籍與當期政策而定。',
      passport: '常見建議為護照保留 6 個月以上效期。',
      arrival: '建議整理住宿、回程機票與停留天數證明。',
      customs: '電子菸、藥品、菸酒、佛像與大額現金規定需出發前查明。',
      health: '高溫與雨季需準備防曬、補水、腸胃藥與防蚊用品。',
    },
    pools: {
      寺廟: ['大皇宮與臥佛寺', '鄭王廟河岸路線'],
      夜市: ['喬德夜市晚餐', '唐人街夜間美食'],
      河岸: ['昭披耶河船運', 'ICONSIAM 河岸晚餐'],
      按摩: ['泰式按摩預約', '飯店泳池休息'],
      美食: ['水門市場午餐', '米其林街邊小吃'],
    },
  },
  sydney: {
    city: '雪梨',
    country: '澳洲',
    route: '台北 → 雪梨',
    weather: '17-25 C',
    emergency: '000',
    currency: 'AUD',
    dailyBudget: { 節省: 110, 均衡: 210, 舒適: 380 },
    tags: ['海港', '自然', '咖啡', '步道', '市集'],
    coords: { x: 82, y: 78 },
    entry: {
      visa: '通常需電子簽證或旅遊授權；依護照國籍與停留目的申請。',
      passport: '確認護照效期、簽證資料與機票姓名一致。',
      arrival: '建議準備住宿、回程機票與旅程資金資料。',
      customs: '澳洲生物安全嚴格，食品、木製品、戶外裝備需誠實申報。',
      health: '戶外行程請注意紫外線、防曬、補水與旅遊保險。',
    },
    pools: {
      海港: ['歌劇院與環形碼頭', 'Manly 渡輪海港路線'],
      自然: ['藍山一日行程', '皇家植物園散步'],
      咖啡: ['Surry Hills 咖啡早午餐', 'Newtown 咖啡與小店'],
      步道: ['Bondi 到 Coogee 步道', 'Barangaroo 海岸步道'],
      市集: ['The Rocks 市集', '魚市場午餐'],
    },
  },
}

const passportOptions = ['台灣', '香港', '日本', '韓國', '新加坡', '美國', '加拿大', '英國', '歐盟', '其他']
const budgetOptions = ['節省', '均衡', '舒適']
const paceOptions = ['輕鬆', '標準', '充實']
const defaultInterests = ['美食', '文化', '自然']

const timeTemplates = {
  輕鬆: ['10:00', '14:30', '18:30'],
  標準: ['09:30', '12:30', '15:30', '19:00'],
  充實: ['08:30', '11:00', '14:00', '17:00', '20:00'],
}

const checklistSeed = ['護照', '簽證/電子授權', '旅遊保險', '住宿確認', '回程機票', '信用卡與現金', '常用藥', '轉接頭']
const appVersion = 2

function readInitialState() {
  if (typeof localStorage === 'undefined') return {}

  try {
    const parsed = JSON.parse(localStorage.getItem('travel-planner-state') || '{}')
    return parsed.appVersion === appVersion ? parsed : {}
  } catch {
    return {}
  }
}

const initialState = readInitialState()

function App() {
  const [destinationId, setDestinationId] = useState(initialState.destinationId || 'paris')
  const [customCity, setCustomCity] = useState(initialState.customCity || '')
  const [passport, setPassport] = useState(initialState.passport || '台灣')
  const [startDate, setStartDate] = useState(initialState.startDate || '2026-08-20')
  const [days, setDays] = useState(initialState.days || 4)
  const [budget, setBudget] = useState(initialState.budget || '均衡')
  const [pace, setPace] = useState(initialState.pace || '標準')
  const [interests, setInterests] = useState(initialState.interests || defaultInterests)
  const [selectedDay, setSelectedDay] = useState(initialState.selectedDay || 0)
  const [itinerary, setItinerary] = useState(
    initialState.itinerary || createGeneratedPlan(destinationProfiles[initialState.destinationId || 'paris'], initialState.days || 4, initialState.pace || '標準', initialState.interests || defaultInterests, initialState.budget || '均衡'),
  )
  const [activeStop, setActiveStop] = useState(null)
  const [newStop, setNewStop] = useState({ time: '13:00', title: '', note: '' })
  const [checkedItems, setCheckedItems] = useState(initialState.checkedItems || [])
  const [toast, setToast] = useState('')

  const destination = useMemo(() => {
    if (destinationId !== 'custom') return destinationProfiles[destinationId]
    return {
      city: customCity.trim() || '自訂城市',
      country: '自訂目的地',
      route: `台北 → ${customCity.trim() || '自訂城市'}`,
      weather: '出發前查詢',
      emergency: '出發前查詢',
      currency: 'LOCAL',
      dailyBudget: { 節省: 80, 均衡: 160, 舒適: 280 },
      tags: ['美食', '文化', '自然', '購物', '休息'],
      coords: { x: 50, y: 50 },
      entry: {
        visa: '自訂目的地需依護照國籍查詢簽證、電子授權或落地簽要求。',
        passport: '建議護照保留 6 個月以上效期，並確認轉機國規定。',
        arrival: '準備住宿、回程機票、旅程目的、保險與財力證明。',
        customs: '食品、藥品、現金、高價物品與商業樣品需查詢官方海關規定。',
        health: '出發前確認疫苗、醫療、旅平險與當地緊急電話。',
      },
      pools: {
        美食: ['在地市場與餐廳探索'],
        文化: ['主要博物館或歷史街區'],
        自然: ['城市公園或近郊自然路線'],
        購物: ['商圈與伴手禮採買'],
        休息: ['飯店休息與彈性時間'],
      },
    }
  }, [customCity, destinationId])

  const activeDayPlan = itinerary[selectedDay] || []
  const dailyCost = destination.dailyBudget[budget] || 160
  const estimatedTotal = dailyCost * Number(days || 1)
  const completedChecklist = checkedItems.length

  useEffect(() => {
    const state = {
      appVersion,
      destinationId,
      customCity,
      passport,
      startDate,
      days,
      budget,
      pace,
      interests,
      selectedDay,
      itinerary,
      checkedItems,
    }
    localStorage.setItem('travel-planner-state', JSON.stringify(state))
  }, [budget, checkedItems, customCity, days, destinationId, interests, itinerary, pace, passport, selectedDay, startDate])

  function showToast(message) {
    setToast(message)
    window.setTimeout(() => setToast(''), 1800)
  }

  function generatePlan() {
    const profile = destinationId === 'custom' ? destination : destinationProfiles[destinationId]
    setItinerary(createGeneratedPlan(profile, days, pace, interests, budget))
    setSelectedDay(0)
    setActiveStop(null)
    showToast('已依條件重新產生行程')
  }

  function toggleInterest(tag) {
    setInterests((current) => {
      if (current.includes(tag)) return current.filter((item) => item !== tag)
      return [...current, tag]
    })
  }

  function addStop() {
    if (!newStop.title.trim()) {
      showToast('請先輸入行程名稱')
      return
    }

    setItinerary((current) => {
      const copy = ensurePlan(current, days)
      const nextStop = {
        id: randomId(),
        time: newStop.time,
        title: newStop.title.trim(),
        type: '自訂',
        note: newStop.note.trim() || '手動新增的行程，可依現場狀況調整。',
        transport: '自訂交通',
        locked: true,
      }
      copy[selectedDay] = [...(copy[selectedDay] || []), nextStop].sort((a, b) => a.time.localeCompare(b.time))
      return copy
    })
    setNewStop({ time: '13:00', title: '', note: '' })
    showToast('已新增到當日行程')
  }

  function deleteStop(stopId) {
    setItinerary((current) => current.map((day) => day.filter((stop) => stop.id !== stopId)))
    if (activeStop?.id === stopId) setActiveStop(null)
    showToast('已刪除行程')
  }

  function moveStop(stopId, direction) {
    setItinerary((current) => {
      const copy = current.map((day) => [...day])
      const day = copy[selectedDay]
      const index = day.findIndex((stop) => stop.id === stopId)
      const target = index + direction
      if (index < 0 || target < 0 || target >= day.length) return current
      const [stop] = day.splice(index, 1)
      day.splice(target, 0, stop)
      return copy
    })
  }

  function toggleChecklist(item) {
    setCheckedItems((current) => (
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item]
    ))
  }

  function savePlan() {
    localStorage.setItem('travel-planner-state', JSON.stringify({
      appVersion,
      destinationId,
      customCity,
      passport,
      startDate,
      days,
      budget,
      pace,
      interests,
      selectedDay,
      itinerary,
      checkedItems,
    }))
    showToast('已儲存到這台裝置')
  }

  function exportPlan() {
    const payload = {
      title: `${destination.city}${days}日旅行規劃`,
      destination,
      passport,
      startDate,
      days,
      budget,
      pace,
      interests,
      estimatedTotal,
      itinerary,
      entryReminder: destination.entry,
      checklist: checklistSeed.map((item) => ({ item, done: checkedItems.includes(item) })),
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `travel-plan-${destination.city}.json`
    link.click()
    URL.revokeObjectURL(url)
    showToast('已匯出 JSON 行程檔')
  }

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label="全球旅行規劃 App">
        <header className="topbar">
          <div>
            <div className="brand-row">
              <Globe2 size={22} />
              <h1>全球旅行規劃</h1>
            </div>
            <p>{destination.route}・{startDate}・{days}天</p>
          </div>
          <button type="button" className="icon-button" onClick={savePlan} aria-label="儲存">
            <Save size={19} />
          </button>
        </header>

        <div className="content-scroll">
          <section className="planner-card">
            <div className="section-title">
              <Plane size={18} />
              <h2>旅程條件</h2>
            </div>
            <div className="control-grid">
              <label>
                <span>目的地</span>
                <select value={destinationId} onChange={(event) => setDestinationId(event.target.value)}>
                  {Object.entries(destinationProfiles).map(([id, item]) => (
                    <option key={id} value={id}>{item.city}・{item.country}</option>
                  ))}
                  <option value="custom">自訂目的地</option>
                </select>
              </label>
              <label>
                <span>護照</span>
                <select value={passport} onChange={(event) => setPassport(event.target.value)}>
                  {passportOptions.map((item) => <option key={item}>{item}</option>)}
                </select>
              </label>
              {destinationId === 'custom' && (
                <label className="wide">
                  <span>自訂城市</span>
                  <input value={customCity} onChange={(event) => setCustomCity(event.target.value)} placeholder="例如：首爾、倫敦、冰島" />
                </label>
              )}
              <label>
                <span>出發日</span>
                <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
              </label>
              <label>
                <span>天數</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={days}
                  onChange={(event) => {
                    setDays(normalizeDays(event.target.value))
                    setSelectedDay(0)
                  }}
                />
              </label>
            </div>

            <Segmented label="預算" icon={WalletCards} value={budget} options={budgetOptions} onChange={setBudget} />
            <Segmented label="節奏" icon={Clock3} value={pace} options={paceOptions} onChange={setPace} />

            <div className="interest-list" aria-label="旅行興趣">
              {destination.tags.map((tag) => (
                <button key={tag} type="button" className={interests.includes(tag) ? 'active' : ''} onClick={() => toggleInterest(tag)}>
                  {tag}
                </button>
              ))}
            </div>

            <button type="button" className="primary-action" onClick={generatePlan}>
              <RefreshCw size={18} />
              依條件產生行程
            </button>
          </section>

          <section className="map-section">
            <MapCanvas destination={destination} />
            <div className="summary-row">
              <SummaryItem label="預估總預算" value={`${destination.currency} ${estimatedTotal.toLocaleString()}`} />
              <SummaryItem label="天氣" value={destination.weather} />
              <SummaryItem label="緊急電話" value={destination.emergency} />
            </div>
          </section>

          <section className="planner-card">
            <div className="section-title split-title">
              <div>
                <CalendarDays size={18} />
                <h2>每日行程</h2>
              </div>
              <button type="button" className="text-button" onClick={exportPlan}>
                <Download size={15} />
                匯出
              </button>
            </div>
            <nav className="day-tabs" aria-label="切換天數">
              {Array.from({ length: Number(days) || 1 }, (_, index) => (
                <button key={index} type="button" className={selectedDay === index ? 'active' : ''} onClick={() => setSelectedDay(index)}>
                  第{index + 1}天
                </button>
              ))}
            </nav>

            <div className="timeline">
              {activeDayPlan.map((item, index) => (
                <ItineraryCard
                  key={item.id}
                  item={item}
                  index={index}
                  accent={destination.accent || '#ff4f8f'}
                  onFollow={() => setActiveStop({ ...item, index })}
                  onDelete={() => deleteStop(item.id)}
                  onMoveUp={() => moveStop(item.id, -1)}
                  onMoveDown={() => moveStop(item.id, 1)}
                />
              ))}
            </div>

            <div className="add-stop">
              <input type="time" value={newStop.time} onChange={(event) => setNewStop({ ...newStop, time: event.target.value })} />
              <input value={newStop.title} onChange={(event) => setNewStop({ ...newStop, title: event.target.value })} placeholder="新增景點或餐廳" />
              <input className="wide" value={newStop.note} onChange={(event) => setNewStop({ ...newStop, note: event.target.value })} placeholder="備註，例如訂位、門票、交通" />
              <button type="button" onClick={addStop}>
                <Plus size={16} />
                新增
              </button>
            </div>
          </section>

          <section className="entry-panel" aria-label="出入境提醒">
            <div className="panel-heading">
              <div>
                <ShieldCheck size={20} />
                <h2>出入境提醒</h2>
              </div>
              <span>{passport}護照</span>
            </div>
            <div className="entry-grid">
              <EntryItem title="簽證/授權" text={destination.entry.visa} tone="pink" />
              <EntryItem title="護照效期" text={destination.entry.passport} tone="teal" />
              <EntryItem title="入境文件" text={destination.entry.arrival} tone="amber" />
              <EntryItem title="海關限制" text={destination.entry.customs} tone="blue" />
            </div>
            <div className="official-note">
              <AlertTriangle size={16} />
              <span>政策會變動，出發前請以航空公司、移民署與目的地官方海關網站為準。</span>
            </div>
          </section>

          <section className="planner-card">
            <div className="section-title split-title">
              <div>
                <ClipboardList size={18} />
                <h2>行前清單</h2>
              </div>
              <span className="small-count">{completedChecklist}/{checklistSeed.length}</span>
            </div>
            <div className="checklist">
              {checklistSeed.map((item) => (
                <button key={item} type="button" className={checkedItems.includes(item) ? 'done' : ''} onClick={() => toggleChecklist(item)}>
                  <Check size={16} />
                  {item}
                </button>
              ))}
            </div>
          </section>
        </div>

        {activeStop && (
          <RouteSheet stop={activeStop} destination={destination} onClose={() => setActiveStop(null)} />
        )}

        {toast && <div className="toast">{toast}</div>}
      </section>
    </main>
  )
}

function buildNote(city, interest, budget, pace, stopIndex) {
  const budgetText = budget === '節省' ? '優先安排交通方便、低成本選項。' : budget === '舒適' ? '可預約較舒適的餐廳或交通。' : '兼顧體驗與預算。'
  const paceText = pace === '輕鬆' ? '保留休息與彈性時間。' : pace === '充實' ? '行程較密，建議先訂票。' : '節奏適中，適合第一次造訪。'
  const timing = stopIndex === 0 ? '從住宿出發，先處理交通銜接。' : '與前一站順路安排。'
  return `${city}・${interest}路線。${budgetText}${paceText}${timing}`
}

function createGeneratedPlan(profile, days, pace, interests, budget) {
  const times = timeTemplates[pace]
  const selectedInterests = interests.length ? interests : profile.tags.slice(0, 3)

  return Array.from({ length: Number(days) || 1 }, (_, dayIndex) => {
    const stopCount = pace === '輕鬆' ? 3 : pace === '充實' ? 5 : 4
    return Array.from({ length: stopCount }, (_, stopIndex) => {
      const interest = selectedInterests[(dayIndex + stopIndex) % selectedInterests.length]
      const pool = profile.pools[interest] || Object.values(profile.pools).flat()
      const title = pool[(dayIndex + stopIndex) % pool.length]
      return {
        id: randomId(),
        time: times[stopIndex],
        title,
        type: interest,
        note: buildNote(profile.city, interest, budget, pace, stopIndex),
        transport: stopIndex === 0 ? '從住宿出發' : stopIndex % 2 ? '步行或大眾運輸' : '短程移動',
        locked: false,
      }
    })
  })
}

function ensurePlan(plan, days) {
  return Array.from({ length: Number(days) || 1 }, (_, index) => [...(plan[index] || [])])
}

function normalizeDays(value) {
  const parsed = Number.parseInt(String(value).replace(/\D/g, ''), 10)
  if (Number.isNaN(parsed)) return 1
  return Math.min(30, Math.max(1, parsed))
}

function randomId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function SummaryItem({ label, value }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function MapCanvas({ destination }) {
  return (
    <div className="map-canvas" aria-hidden="true">
      <div className="route-line"></div>
      <span className="continent c1">N. America</span>
      <span className="continent c2">Europe</span>
      <span className="continent c3">Asia</span>
      <span className="continent c4">Oceania</span>
      <div className="destination-pin" style={{ left: `${destination.coords.x}%`, top: `${destination.coords.y}%` }}>
        <MapPin size={18} />
        <span>{destination.city}</span>
      </div>
    </div>
  )
}

function ItineraryCard({ item, index, accent, onFollow, onDelete, onMoveUp, onMoveDown }) {
  return (
    <article className="itinerary-card">
      <div className="card-time">
        <span>{item.time}</span>
        <strong style={{ background: accent }}>{index + 1}</strong>
      </div>
      <div className="card-body">
        <div className="card-title-row">
          <div className="type-chip">
            <Map size={14} />
            {item.type}
          </div>
          <span>{item.transport}</span>
        </div>
        <h3>{item.title}</h3>
        <p>{item.note}</p>
        <div className="card-actions">
          <button type="button" className="follow-button" onClick={onFollow}>
            <Navigation size={15} />
            跟隨行程順序
          </button>
          <button type="button" onClick={onMoveUp} aria-label="上移"><ArrowUp size={15} /></button>
          <button type="button" onClick={onMoveDown} aria-label="下移"><ArrowDown size={15} /></button>
          <button type="button" onClick={onDelete} aria-label="刪除"><Trash2 size={15} /></button>
        </div>
      </div>
    </article>
  )
}

function EntryItem({ title, text, tone }) {
  return (
    <article className={`entry-item ${tone}`}>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}

function Segmented({ label, icon: Icon, value, options, onChange }) {
  return (
    <div className="segmented">
      <div className="segmented-label">
        <Icon size={15} />
        <span>{label}</span>
      </div>
      <div className="segmented-options">
        {options.map((option) => (
          <button key={option} type="button" className={value === option ? 'active' : ''} onClick={() => onChange(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

function RouteSheet({ stop, destination, onClose }) {
  return (
    <div className="route-sheet" role="dialog" aria-modal="true" aria-label="跟隨行程順序">
      <div className="route-card">
        <button type="button" className="close-button" onClick={onClose} aria-label="關閉">
          <X size={18} />
        </button>
        <div className="section-title">
          <Navigation size={18} />
          <h2>正在跟隨第 {stop.index + 1} 站</h2>
        </div>
        <h3>{stop.time}・{stop.title}</h3>
        <p>{stop.note}</p>
        <div className="route-steps">
          <span>1. 從目前位置或住宿出發</span>
          <span>2. 使用 {stop.transport}</span>
          <span>3. 抵達後確認下一站時間</span>
        </div>
        <a
          className="primary-action"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${destination.city} ${stop.title}`)}`}
          target="_blank"
          rel="noreferrer"
        >
          <MapPin size={18} />
          用 Google Maps 開啟
        </a>
      </div>
    </div>
  )
}

export default App
