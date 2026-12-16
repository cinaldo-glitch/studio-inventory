import { useState, useEffect, useCallback, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { createClient } from '@supabase/supabase-js';
import { Scanner } from '@yudiel/react-qr-scanner';

const SUPABASE_URL = 'https://luqsaqktiglquspuxrxx.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx1cXNhcWt0aWdscXVzcHV4cnh4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIxMTQ5MzYsImV4cCI6MjA5NzY5MDkzNn0.WxE4wVBKlLMNrcGd6989_Vi0TQmGgEc-Ayz9m4ytmIQ';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Barlow:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #0C0C0C; }
  body { font-family: 'Barlow', sans-serif; color: #fff; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: #111; }
  ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
  .fade-in { animation: fadeIn .25s ease-out; }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .slide-up { animation: slideUp .3s cubic-bezier(.16,1,.3,1); }
  @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  .btn-primary { background: #FBB724; color: #0C0C0C; font: 700 15px/1 'Barlow',sans-serif; letter-spacing:.02em; border: none; border-radius: 10px; padding: 14px 22px; cursor: pointer; transition: all .15s ease; width: 100%; }
  .btn-primary:hover { background: #F5A500; }
  .btn-primary:disabled { opacity: .35; cursor: not-allowed; }
  .btn-scan { background: #1a1a1a; color: #FBB724; font: 700 14px/1 'Barlow',sans-serif; border: 2px solid #FBB724; border-radius: 10px; padding: 14px 18px; cursor: pointer; transition: all .15s ease; display: flex; align-items: center; justify-content: center; gap: 8px; }
  .btn-scan:hover { background: #FBB72422; }
  .btn-ghost { background: transparent; color: #888; font: 600 13px/1 'Barlow',sans-serif; border: 1px solid #252525; border-radius: 8px; padding: 10px 16px; cursor: pointer; transition: all .15s ease; }
  .btn-ghost:hover { border-color: #3a3a3a; color: #ccc; }
  .btn-danger { background: transparent; color: #F87171; font: 600 12px/1 'Barlow',sans-serif; border: 1px solid #3a2020; border-radius: 8px; padding: 7px 10px; cursor: pointer; transition: all .15s ease; flex-shrink: 0; }
  .btn-danger:hover { background: #3a2020; border-color: #F87171; }
  .btn-edit { background: transparent; color: #888; font: 600 12px/1 'Barlow',sans-serif; border: 1px solid #2a2a2a; border-radius: 8px; padding: 7px 10px; cursor: pointer; transition: all .15s ease; flex-shrink: 0; }
  .btn-edit:hover { border-color: #FBB724; color: #FBB724; }
  .card { background: #141414; border: 1px solid #202020; border-radius: 12px; }
  .scannable-item { background: #141414; border: 1.5px solid #1E1E1E; border-radius: 10px; padding: 12px 14px; cursor: pointer; transition: all .12s ease; display: flex; align-items: center; gap: 12px; user-select: none; }
  .scannable-item:hover { border-color: #333; }
  .scannable-item.in-cart { border-color: #22C55E; background: rgba(34,197,94,.06); }
  .scannable-item.flash { animation: flashAnim .5s ease-out; }
  @keyframes flashAnim { 0% { background: rgba(251,183,36,.3); border-color: #FBB724; transform: scale(1.02); } 100% { background: #141414; transform: scale(1); } }
  .action-tile { background: #141414; border: 1.5px solid #1E1E1E; border-radius: 12px; padding: 18px; cursor: pointer; transition: all .18s ease; text-align: left; width: 100%; }
  .action-tile:hover { border-color: #FBB724; transform: translateY(-2px); }
  .code-input { width: 100%; background: #1a1a1a; border: 2px solid #FBB72444; border-radius: 12px; padding: 14px 16px; color: #FBB724; font: 700 16px/1 'DM Mono',monospace; outline: none; transition: all .15s; letter-spacing: .05em; text-transform: uppercase; }
  .code-input:focus { border-color: #FBB724; }
  .code-input::placeholder { color: #4a4a4a; }
  .search-input { width: 100%; background: #141414; border: 1px solid #202020; border-radius: 9px; padding: 10px 14px; color: #ddd; font: 400 14px/1 'Barlow',sans-serif; outline: none; }
  .admin-input { width: 100%; background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 8px; padding: 11px 14px; color: #ddd; font: 400 14px/1 'Barlow',sans-serif; outline: none; transition: border-color .15s; }
  .admin-input:focus { border-color: #555; }
  .admin-input::placeholder { color: #aaa; }
  .scanner-overlay { position: fixed; inset: 0; background: #000; z-index: 1000; display: flex; flex-direction: column; }
  .scanner-overlay video { object-fit: cover !important; }
  @media print { body { background: white !important; } .no-print { display: none !important; } }
`;

const CATEGORIES = {
  STAT: { name: 'Statywy',      icon: '📐' },
  LAMP: { name: 'Lampy',        icon: '💡' },
  GENE: { name: 'Generatory',   icon: '⚡' },
  SOFT: { name: 'Modyfikatory', icon: '🔲' },
  TRIG: { name: 'Wyzwalacze',   icon: '📡' },
  BATT: { name: 'Baterie',      icon: '🔋' },
  BGND: { name: 'Tła',          icon: '🖼️' },
  APPA: { name: 'Aparaty',      icon: '📷' },
  INNE: { name: 'Inne',         icon: '📦' },
};

const PRESET_COLORS = ['#FBB724','#34D399','#818CF8','#FB7185','#38BDF8','#F97316','#A78BFA','#4ADE80'];
const DEFAULT_ADMIN_PASSWORD = 'admin1';
const ADMIN_IDENTITY_STORAGE_KEY = 'studio_admin_identity';

function now() {
  const d = new Date();
  return `${d.toLocaleDateString('pl-PL')} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
}

const getLocationLabel = (loc, users) => {
  if (loc === 'warehouse') return 'Magazyn';
  const user = (users||[]).find(u => u.id === loc);
  return user ? user.name : loc;
};

function Avatar({ user, size = 40 }) {
  return <div style={{ width:size, height:size, borderRadius:size/2, background:user.color+'1A', border:`1.5px solid ${user.color}44`, display:'flex', alignItems:'center', justifyContent:'center', color:user.color, fontFamily:'DM Mono,monospace', fontWeight:500, fontSize:size*.34, flexShrink:0 }}>{user.initials}</div>;
}

const SCAN_FORMATS = ['code_128','code_39','ean_13','ean_8','upc_a','upc_e','itf','codabar','qr_code','data_matrix'];

// Skaner oparty o @yudiel/react-qr-scanner: na Chrome/Android korzysta z natywnego BarcodeDetector,
// a na Safari/iOS automatycznie przełącza się na wbudowany polyfill (biblioteka `barcode-detector`,
// silnik ZXing-WASM) — bo natywnego BarcodeDetector w Safari NIE MA. Poprzednia wersja korzystała
// wyłącznie z natywnego API, więc na iPhone w ogóle nie wykrywała kodów (pętla kręciła się w kółko
// bez żadnego mechanizmu skanowania w tle).
function QRScannerModal({ onScan, onClose, scannedCount }) {
  const [lastFeedback, setLastFeedback] = useState(null);
  const scannerRef = useRef(null);

  // Kształt ramki celowniczej: poziomy (domyślny) albo pionowy — dla naklejek, na których kod
  // jest obrócony o 90°. Dzięki temu nie trzeba obracać telefonu (a więc i aplikacji) do poziomu.
  // Wybór jest zapamiętywany na urządzeniu.
  const [frameVertical, setFrameVertical] = useState(() => {
    try { return localStorage.getItem('studio_scan_frame') === 'vertical'; } catch(e) { return false; }
  });
  const toggleFrame = () => {
    setFrameVertical(v => {
      const next = !v;
      try { localStorage.setItem('studio_scan_frame', next ? 'vertical' : 'horizontal'); } catch(e) { /* tryb prywatny — pomijamy */ }
      return next;
    });
  };
  const frameSize = frameVertical
    ? { width:130, height:'72%', maxHeight:380 }
    : { width:'85%', maxWidth:340, height:120 };

  // Android: część telefonów nie łapie ostrości z automatu przy bliskiej odległości od kodu
  // (aparat zostaje "zablokowany" na ostrości ustawionej w momencie startu strumienia).
  // Wymuszamy tryb ciągłego auto-focusu, jeśli aparat go wspiera — bezpiecznie ignorowane,
  // gdy urządzenie tego nie obsługuje (np. iPhone, który i tak ostrzy poprawnie sam).
  useEffect(() => {
    let cancelled = false;
    let retryTimer = null;
    const forceContinuousFocus = () => {
      if (cancelled) return;
      const stream = scannerRef.current?.getStream?.();
      const track = stream?.getVideoTracks?.()[0];
      if (!track) { retryTimer = setTimeout(forceContinuousFocus, 300); return; }
      try {
        const caps = track.getCapabilities?.();
        if (caps?.focusMode?.includes('continuous')) {
          track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
        }
      } catch(e) { /* urządzenie nie wspiera sterowania ostrością — ignorujemy */ }
    };
    retryTimer = setTimeout(forceContinuousFocus, 600);
    return () => { cancelled = true; if (retryTimer) clearTimeout(retryTimer); };
  }, []);

  const handleDetected = (codes) => {
    if (!codes?.length) return;
    const code = (codes[0].rawValue||'').toUpperCase().trim();
    if (!code) return;
    if (navigator.vibrate) navigator.vibrate(80);
    const result = onScan(code);
    setLastFeedback({ code, ok: result.ok, msg: result.msg });
    setTimeout(() => setLastFeedback(null), 2000);
  };

  return (
    <div className="scanner-overlay">
      <div style={{ padding:'16px 20px', background:'#0C0C0C', borderBottom:'1px solid #222', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div>
          <div style={{ color:'#fff', fontWeight:700, fontSize:16, whiteSpace:'nowrap' }}>📷 Skanuj kod</div>
          <div style={{ color:'#888', fontSize:13, marginTop:2, whiteSpace:'nowrap' }}>Zeskanowane: {scannedCount}</div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <button className="btn-ghost" onClick={toggleFrame} style={{ padding:'10px 12px', fontSize:13, color:'#FBB724', borderColor:'#FBB72466', whiteSpace:'nowrap' }}>{frameVertical ? '↔ Pozioma' : '↕ Pionowa'}</button>
          <button className="btn-primary" onClick={onClose} style={{ width:'auto', padding:'10px 16px', fontSize:14, whiteSpace:'nowrap' }}>✓ Gotowe</button>
        </div>
      </div>
      <div style={{ flex:1, position:'relative', background:'#000', overflow:'hidden' }}>
        <Scanner
          ref={scannerRef}
          onScan={handleDetected}
          onError={(err) => console.error('Błąd skanera:', err)}
          constraints={{ facingMode:'environment', width:{ ideal:1920 }, height:{ ideal:1080 } }}
          formats={SCAN_FORMATS}
          allowMultiple={true}
          scanDelay={1200}
          sound={false}
          components={{ finder:false, torch:true, zoom:false, onOff:false }}
          styles={{ container:{ width:'100%', height:'100%' }, video:{ objectFit:'cover', width:'100%', height:'100%' } }}
        />
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ ...frameSize, border:'3px solid #FBB724', borderRadius:12, boxShadow:'0 0 0 9999px rgba(0,0,0,0.5)', position:'relative' }}>
            {[{top:0,left:0},{top:0,right:0},{bottom:0,left:0},{bottom:0,right:0}].map((pos,i) => (
              <div key={i} style={{ position:'absolute', width:20, height:20, borderColor:'#FBB724', borderStyle:'solid', borderWidth:0, ...(pos.top===0?{borderTopWidth:4}:{borderBottomWidth:4}), ...(pos.left===0?{borderLeftWidth:4}:{borderRightWidth:4}), ...pos }} />
            ))}
          </div>
        </div>
        {lastFeedback && (
          <div className="slide-up" style={{ position:'absolute', bottom:24, left:'50%', transform:'translateX(-50%)', background:lastFeedback.ok?'rgba(34,197,94,0.95)':'rgba(248,113,113,0.95)', color:'#fff', padding:'12px 20px', borderRadius:10, fontWeight:600, fontSize:14, maxWidth:'85%', textAlign:'center', zIndex:5 }}>
            {lastFeedback.ok?'✓ ':'⚠️ '}<strong>{lastFeedback.code}</strong>
            {lastFeedback.msg && <div style={{ fontSize:12, marginTop:4, opacity:.9 }}>{lastFeedback.msg}</div>}
          </div>
        )}
      </div>
      <div style={{ padding:'14px 20px', background:'#0C0C0C', borderTop:'1px solid #222', textAlign:'center', color:'#888', fontSize:13 }}>{frameVertical ? 'Kod naklejony pionowo — ustaw go w pionowej ramce, telefon trzymaj normalnie (bez obracania)' : 'Skieruj aparat na kod QR lub kod kreskowy — trzymaj ok. 10-15 cm od kodu'}</div>
    </div>
  );
}

function AdminLoginView({ adminPassword, onLogin, onBack }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const handleSubmit = () => { if (password === adminPassword) onLogin(); else { setError('Nieprawidłowe hasło'); setPassword(''); } };
  return (
    <div className="fade-in" style={{ padding:'0 20px 40px', maxWidth:400, margin:'0 auto' }}>
      <div style={{ textAlign:'center', padding:'50px 0 32px' }}>
        <div style={{ fontSize:40, marginBottom:12 }}>🔐</div>
        <div style={{ color:'#fff', fontWeight:800, fontSize:22 }}>Panel Admina</div>
        <div style={{ color:'#888', fontSize:13, marginTop:6 }}>Wprowadź hasło dostępu</div>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        <input className="admin-input" type="password" placeholder="Hasło" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} onKeyDown={e => e.key==='Enter'&&handleSubmit()} style={{ fontSize:16, padding:'14px 16px' }} />
        {error && <div style={{ color:'#F87171', fontSize:13 }}>⚠️ {error}</div>}
        <button className="btn-primary" onClick={handleSubmit} disabled={!password}>Zaloguj →</button>
        <button className="btn-ghost" onClick={onBack} style={{ textAlign:'center' }}>← Powrót</button>
      </div>
      <div style={{ marginTop:24, padding:14, background:'#141414', borderRadius:10, border:'1px solid #202020', color:'#666', fontSize:12, textAlign:'center' }}>
        Zapomniałeś hasła? Zaloguj się na swoje własne konto (jeśli masz uprawnienia administratora) i wejdź w „🔧 Panel Admina” z menu głównego — tam, w zakładce „⚙️ Ustawienia”, możesz podejrzeć i zmienić to hasło.
      </div>
    </div>
  );
}

// ── AdminIdentityPicker — kim jesteś (dla wejścia przez wspólne hasło) ──────
function AdminIdentityPicker({ admins, onPick, onSkip, onBack }) {
  return (
    <div className="fade-in" style={{ padding:'0 20px 40px', maxWidth:400, margin:'0 auto' }}>
      <div style={{ textAlign:'center', padding:'50px 0 28px' }}>
        <div style={{ fontSize:40, marginBottom:12 }}>👋</div>
        <div style={{ color:'#fff', fontWeight:800, fontSize:22 }}>Kim jesteś?</div>
        <div style={{ color:'#888', fontSize:13, marginTop:6, lineHeight:1.5 }}>Żeby wiedzieć, które raporty już widziałeś/aś — wybierz swoje imię i nazwisko</div>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {admins.map(a => (
          <button key={a.id} onClick={() => onPick(a)} className="card" style={{ padding:'14px 16px', display:'flex', alignItems:'center', gap:12, cursor:'pointer', border:'1px solid #202020', background:'#141414', width:'100%', textAlign:'left' }}>
            <Avatar user={a} size={38} />
            <div style={{ color:'#eee', fontWeight:600, fontSize:15 }}>{a.name}</div>
          </button>
        ))}
        {admins.length===0 && <div style={{ color:'#555', fontSize:13, textAlign:'center', padding:20 }}>Brak kont z uprawnieniami administratora — możesz pominąć ten krok.</div>}
      </div>
      <button className="btn-ghost" onClick={onSkip} style={{ textAlign:'center', width:'100%', marginTop:16 }}>Pomiń (bez oznaczania przeczytanych)</button>
      <button className="btn-ghost" onClick={onBack} style={{ textAlign:'center', width:'100%', marginTop:8 }}>← Powrót</button>
    </div>
  );
}

// ── ImportPanel ─────────────────────────────────────────────────────────────
function ImportPanel({ equipment, onSaveEquipment, onClose }) {
  const [raw, setRaw] = useState('');
  const [parsed, setParsed] = useState([]);
  const [done, setDone] = useState(false);

  const parseText = (text) => {
    if (!text.trim()) { setParsed([]); return; }
    const lines = text.trim().split('\n').filter(l => l.trim());
    const seenCodes = new Set(); // FIX #6: detect duplicates within batch
    const items = lines.map(line => {
      const sep = line.includes('\t') ? '\t' : ',';
      const parts = line.split(sep).map(p => p.trim().replace(/^"|"$/g,''));
      const code = (parts[0]||'').toUpperCase().trim();
      const name = (parts[1]||'').trim();
      const rawCat = (parts[2]||'').toUpperCase().trim();
      const cat = Object.keys(CATEGORIES).includes(rawCat) ? rawCat : 'INNE';
      const isDup = !!equipment.find(e => e.code === code) || seenCodes.has(code);
      if (code) seenCodes.add(code);
      const valid = !!(code && name);
      return { code, name, cat, isDup, valid };
    });
    setParsed(items);
  };

  const toImport = parsed.filter(i => i.valid && !i.isDup);
  const dupCount = parsed.filter(i => i.isDup).length;

  const handleImport = () => {
    const newItems = toImport.map(item => ({ id:'e'+Date.now()+'_'+Math.random().toString(36).slice(2), code:item.code, name:item.name, cat:item.cat, location:'warehouse', assigned_to:null }));
    onSaveEquipment([...equipment, ...newItems]);
    setDone(true);
  };

  if (done) return (
    <div className="card slide-up" style={{ padding:20, marginBottom:14, textAlign:'center' }}>
      <div style={{ fontSize:36, marginBottom:8 }}>✅</div>
      <div style={{ color:'#22C55E', fontWeight:700, fontSize:16, marginBottom:4 }}>Zaimportowano {toImport.length} elementów!</div>
      <button className="btn-primary" onClick={onClose} style={{ marginTop:8 }}>Gotowe</button>
    </div>
  );

  return (
    <div className="card slide-up" style={{ padding:16, marginBottom:14 }}>
      <div style={{ color:'#888', fontSize:11, marginBottom:10, textTransform:'uppercase', letterSpacing:'.08em' }}>📥 Import z Excela</div>
      <div style={{ background:'#1a1a1a', borderRadius:8, padding:12, marginBottom:12, border:'1px solid #2a2a2a', fontSize:13, color:'#aaa', lineHeight:1.6 }}>
        <strong style={{ color:'#FBB724' }}>Jak:</strong> Zaznacz w Excelu kolumny <strong style={{ color:'#fff' }}>KOD</strong>, <strong style={{ color:'#fff' }}>NAZWA</strong>, <strong style={{ color:'#fff' }}>KATEGORIA</strong> → Cmd+C → wklej poniżej
      </div>
      <textarea value={raw} onChange={e => { setRaw(e.target.value); parseText(e.target.value); }}
        placeholder={"16000005134\tGenerator Broncolor Scoro\tGENE\n..."}
        style={{ width:'100%', minHeight:120, background:'#111', border:'2px solid #FBB72444', borderRadius:10, padding:12, color:'#FBB724', fontFamily:'DM Mono,monospace', fontSize:12, outline:'none', resize:'vertical', lineHeight:1.5 }} />
      {parsed.length > 0 && (
        <div className="slide-up" style={{ marginTop:12 }}>
          <div style={{ display:'flex', gap:8, marginBottom:10, flexWrap:'wrap' }}>
            <div style={{ background:'#1a2a1a', border:'1px solid #22C55E33', borderRadius:8, padding:'6px 12px', color:'#22C55E', fontSize:13, fontWeight:600 }}>✓ {toImport.length} do importu</div>
            {dupCount > 0 && <div style={{ background:'#2a2010', border:'1px solid #FBB72433', borderRadius:8, padding:'6px 12px', color:'#FBB724', fontSize:13 }}>⚠ {dupCount} duplikatów</div>}
          </div>
          <div style={{ display:'flex', gap:8 }}>
            <button className="btn-primary" onClick={handleImport} disabled={toImport.length===0}>✓ Importuj {toImport.length} →</button>
            <button className="btn-ghost" onClick={onClose} style={{ flexShrink:0 }}>Anuluj</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── UserEditFormInline — poza komponentem (fix utraty fokusa) ───────────────
function UserEditFormInline({ title, name, onNameChange, role, onRoleChange, login, onLoginChange, password, onPasswordChange, isAdmin, onIsAdminChange, selectedColor, onColorChange, initials, onSave, onCancel, saveLabel }) {
  return (
    <div className="card slide-up" style={{ padding:16, marginBottom:14, border:'1px solid #FBB72433' }}>
      <div style={{ color:'#888', fontSize:11, marginBottom:12, textTransform:'uppercase', letterSpacing:'.08em' }}>{title}</div>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14, padding:'10px 12px', background:'#1a1a1a', borderRadius:8 }}>
        <div style={{ width:40, height:40, borderRadius:20, background:selectedColor+'1A', border:`1.5px solid ${selectedColor}44`, display:'flex', alignItems:'center', justifyContent:'center', color:selectedColor, fontFamily:'DM Mono,monospace', fontWeight:500, fontSize:14 }}>{initials}</div>
        <div><div style={{ color:'#eee', fontWeight:600, fontSize:14 }}>{name||'Imię i nazwisko'}</div><div style={{ color:'#666', fontSize:12 }}>{role||'Rola'}</div></div>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        <input className="admin-input" placeholder="Imię i nazwisko *" value={name} onChange={e=>onNameChange(e.target.value)} />
        <input className="admin-input" placeholder="Rola (np. Fotograf modelkowy)" value={role} onChange={e=>onRoleChange(e.target.value)} />
        <div style={{ borderTop:'1px solid #222', paddingTop:10 }}>
          <div style={{ color:'#FBB724', fontSize:11, marginBottom:8, textTransform:'uppercase', letterSpacing:'.06em' }}>🔑 Dane logowania</div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            <input className="admin-input" placeholder="Login (np. tomasz.babinek) *" value={login} onChange={e=>onLoginChange(e.target.value.toLowerCase())} autoCapitalize="none" autoCorrect="off" autoComplete="new-password" />
            <input className="admin-input" type="text" placeholder="Hasło *" value={password} onChange={e=>onPasswordChange(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        <div onClick={()=>onIsAdminChange(!isAdmin)} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 14px', background:'#1a1a1a', borderRadius:8, cursor:'pointer', border:`1px solid ${isAdmin?'#22C55E33':'#2a2a2a'}` }}>
          <div>
            <div style={{ color:'#eee', fontSize:13, fontWeight:600 }}>Uprawnienia administratora</div>
            <div style={{ color:'#666', fontSize:12, marginTop:2 }}>Dostęp do Panelu Admina po zalogowaniu</div>
          </div>
          <div style={{ width:48, height:26, borderRadius:13, background:isAdmin?'#22C55E':'#333', position:'relative', transition:'background .2s', flexShrink:0, marginLeft:12 }}>
            <div style={{ position:'absolute', top:3, left:isAdmin?23:3, width:20, height:20, borderRadius:10, background:'#fff', transition:'left .2s', boxShadow:'0 1px 3px rgba(0,0,0,0.3)' }} />
          </div>
        </div>
        <div>
          <div style={{ color:'#666', fontSize:12, marginBottom:8 }}>Kolor awatara</div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {PRESET_COLORS.map(c => <div key={c} onClick={()=>onColorChange(c)} style={{ width:32, height:32, borderRadius:16, background:c, cursor:'pointer', border:selectedColor===c?'3px solid #fff':'3px solid transparent', transition:'border-color .15s' }} />)}
          </div>
        </div>
        <div style={{ display:'flex', gap:8, marginTop:4 }}>
          <button className="btn-primary" onClick={onSave} disabled={!name.trim()||!login.trim()||!password.trim()}>{saveLabel}</button>
          <button className="btn-ghost" onClick={onCancel} style={{ flexShrink:0 }}>Anuluj</button>
        </div>
      </div>
    </div>
  );
}

// ── UsersTab ────────────────────────────────────────────────────────────────
function UsersTab({ users, onSaveUsers, onUpdateUser }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

  const initials = name.trim().split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2)||'??';
  const resetForm = () => { setName(''); setRole(''); setLogin(''); setPassword(''); setIsAdmin(false); setSelectedColor(PRESET_COLORS[0]); };

  const handleAdd = () => {
    if (!name.trim()||!login.trim()||!password.trim()) return;
    if (users.find(u => u.login===login.trim())) { alert(`Login "${login.trim()}" jest już zajęty!`); return; } // FIX #7
    onSaveUsers([...users, { id:'u'+Date.now(), name:name.trim(), role:role.trim()||'Fotograf', initials, color:selectedColor, login:login.trim(), password, is_admin:isAdmin }]);
    resetForm(); setShowAddForm(false);
  };

  const handleEditStart = (user) => {
    setEditingUser(user); setName(user.name); setRole(user.role);
    setLogin(user.login||''); setPassword(user.password||'');
    setIsAdmin(user.is_admin||false); setSelectedColor(user.color); setShowAddForm(false);
  };

  const handleEditSave = () => {
    if (!name.trim()||!login.trim()||!password.trim()) return;
    if (users.find(u => u.login===login.trim() && u.id!==editingUser.id)) { alert(`Login "${login.trim()}" jest już zajęty!`); return; } // FIX #7
    const newInitials = name.trim().split(' ').filter(Boolean).map(w=>w[0]).join('').toUpperCase().slice(0,2)||'??';
    onUpdateUser({ ...editingUser, name:name.trim(), role:role.trim()||'Fotograf', initials:newInitials, color:selectedColor, login:login.trim(), password, is_admin:isAdmin });
    setEditingUser(null); resetForm();
  };

  const handleDelete = (userId) => {
    if (!window.confirm('Usunąć tego użytkownika? Jego sprzęt wróci do magazynu.')) return;
    onSaveUsers(users.filter(u=>u.id!==userId));
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
        <div style={{ color:'#888', fontSize:13 }}>{users.length} użytkowników</div>
        <button className="btn-primary" onClick={()=>{ setShowAddForm(!showAddForm); setEditingUser(null); resetForm(); }} style={{ width:'auto', padding:'8px 16px', fontSize:13 }}>
          {showAddForm?'✕ Anuluj':'+ Dodaj użytkownika'}
        </button>
      </div>

      {showAddForm && !editingUser && (
        <UserEditFormInline title="Nowy użytkownik" name={name} onNameChange={setName} role={role} onRoleChange={setRole} login={login} onLoginChange={setLogin} password={password} onPasswordChange={setPassword} isAdmin={isAdmin} onIsAdminChange={setIsAdmin} selectedColor={selectedColor} onColorChange={setSelectedColor} initials={initials} onSave={handleAdd} onCancel={()=>{ setShowAddForm(false); resetForm(); }} saveLabel="Dodaj użytkownika" />
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {users.map(u => (
          <div key={u.id}>
            <div className="card" style={{ padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
              <Avatar user={u} size={40} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:'#eee', fontWeight:600, fontSize:14 }}>{u.name}</div>
                <div style={{ color:'#888', fontSize:12, marginTop:2 }}>{u.role}</div>
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:2 }}>
                  {u.login && <div style={{ color:'#555', fontSize:11, fontFamily:'DM Mono,monospace' }}>@{u.login}</div>}
                  {!u.login && <div style={{ color:'#F87171', fontSize:11 }}>⚠️ Brak loginu</div>}
                  {u.is_admin && <div style={{ background:'#22C55E22', color:'#22C55E', fontSize:10, fontWeight:700, padding:'1px 6px', borderRadius:4, border:'1px solid #22C55E44' }}>ADMIN</div>}
                </div>
              </div>
              <div style={{ display:'flex', gap:6 }}>
                <button className="btn-edit" onClick={()=>editingUser?.id===u.id?setEditingUser(null):handleEditStart(u)}>✏️</button>
                <button className="btn-danger" onClick={()=>handleDelete(u.id)}>Usuń</button>
              </div>
            </div>
            {editingUser?.id===u.id && (
              <div style={{ marginTop:4 }}>
                <UserEditFormInline title={`Edytuj: ${u.name}`} name={name} onNameChange={setName} role={role} onRoleChange={setRole} login={login} onLoginChange={setLogin} password={password} onPasswordChange={setPassword} isAdmin={isAdmin} onIsAdminChange={setIsAdmin} selectedColor={selectedColor} onColorChange={setSelectedColor} initials={initials} onSave={handleEditSave} onCancel={()=>{ setEditingUser(null); resetForm(); }} saveLabel="💾 Zapisz zmiany" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── EquipmentTab ────────────────────────────────────────────────────────────
function EquipmentTab({ equipment, onSaveEquipment, onUpdateEquipment }) {
  const [mode, setMode] = useState('list');
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [cat, setCat] = useState('LAMP');
  const [editName, setEditName] = useState('');
  const [editCat, setEditCat] = useState('LAMP');

  const selectStyle = { background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:8, padding:'11px 14px', color:'#ddd', fontSize:14, outline:'none', width:'100%' };

  const handleAdd = () => {
    const trimCode = code.trim().toUpperCase();
    if (!trimCode||!name.trim()) return;
    if (equipment.find(e => e.code===trimCode)) { alert(`Kod ${trimCode} już istnieje!`); return; }
    onSaveEquipment([...equipment, { id:'e'+Date.now(), code:trimCode, name:name.trim(), cat, location:'warehouse', assigned_to:null }]);
    setCode(''); setName(''); setCat('LAMP'); setMode('list');
  };

  const handleEditStart = (item) => { setEditingItem(item); setEditName(item.name); setEditCat(item.cat); };
  const handleEditSave = () => { if (!editName.trim()) return; onUpdateEquipment({ ...editingItem, name:editName.trim(), cat:editCat }); setEditingItem(null); };
  const handleDelete = (itemId) => { if (!window.confirm('Usunąć ten element?')) return; onSaveEquipment(equipment.filter(e => e.id!==itemId)); };

  const filtered = equipment.filter(e => !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.code.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14, gap:8, flexWrap:'wrap' }}>
        <div style={{ color:'#888', fontSize:13 }}>{equipment.length} elementów</div>
        <div style={{ display:'flex', gap:6 }}>
          <button onClick={()=>setMode(mode==='import'?'list':'import')} style={{ background:mode==='import'?'#1a1a1a':'#1a2a1a', color:mode==='import'?'#888':'#22C55E', border:`1px solid ${mode==='import'?'#333':'#22C55E44'}`, borderRadius:8, padding:'8px 12px', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'Barlow,sans-serif' }}>
            {mode==='import'?'✕ Anuluj':'📥 Import z Excela'}
          </button>
          <button className="btn-primary" onClick={()=>setMode(mode==='add'?'list':'add')} style={{ width:'auto', padding:'8px 12px', fontSize:12 }}>{mode==='add'?'✕ Anuluj':'+ Dodaj'}</button>
        </div>
      </div>

      {mode==='import' && <ImportPanel equipment={equipment} onSaveEquipment={onSaveEquipment} onClose={()=>setMode('list')} />}

      {mode==='add' && (
        <div className="card slide-up" style={{ padding:16, marginBottom:14 }}>
          <div style={{ color:'#888', fontSize:11, marginBottom:12, textTransform:'uppercase', letterSpacing:'.08em' }}>Nowy element</div>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            <input className="admin-input" placeholder="Kod z naklejki *" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} style={{ fontFamily:'DM Mono,monospace' }} />
            <input className="admin-input" placeholder="Nazwa sprzętu *" value={name} onChange={e=>setName(e.target.value)} />
            <select value={cat} onChange={e=>setCat(e.target.value)} style={selectStyle}>
              {Object.entries(CATEGORIES).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
            </select>
            <button className="btn-primary" onClick={handleAdd} disabled={!code.trim()||!name.trim()} style={{ marginTop:4 }}>Dodaj do magazynu</button>
          </div>
        </div>
      )}

      <input className="search-input" placeholder="🔍 Szukaj..." value={search} onChange={e=>setSearch(e.target.value)} style={{ marginBottom:12 }} />

      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {filtered.map(item => (
          <div key={item.id}>
            <div className="card" style={{ padding:'10px 13px', display:'flex', alignItems:'center', gap:10 }}>
              <span style={{ fontSize:20 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:'#ccc', fontSize:13, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{item.name}</div>
                <div style={{ fontFamily:'DM Mono,monospace', fontSize:11, color:'#666', marginTop:2 }}>{item.code}</div>
              </div>
              <div style={{ display:'flex', gap:6 }}>
                <button className="btn-edit" onClick={()=>editingItem?.id===item.id?setEditingItem(null):handleEditStart(item)}>{editingItem?.id===item.id?'✕':'✏️'}</button>
                <button className="btn-danger" onClick={()=>handleDelete(item.id)} style={{ padding:'6px 10px', fontSize:12 }}>Usuń</button>
              </div>
            </div>
            {editingItem?.id===item.id && (
              <div className="card slide-up" style={{ padding:14, marginTop:4, border:'1px solid #FBB72433' }}>
                <div style={{ color:'#555', fontSize:11, marginBottom:8, fontFamily:'DM Mono,monospace' }}>Kod: {item.code}</div>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  <input className="admin-input" placeholder="Nazwa *" value={editName} onChange={e=>setEditName(e.target.value)} />
                  <select value={editCat} onChange={e=>setEditCat(e.target.value)} style={selectStyle}>
                    {Object.entries(CATEGORIES).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.name}</option>)}
                  </select>
                  <div style={{ display:'flex', gap:8 }}>
                    <button className="btn-primary" onClick={handleEditSave} disabled={!editName.trim()}>💾 Zapisz</button>
                    <button className="btn-ghost" onClick={()=>setEditingItem(null)} style={{ flexShrink:0 }}>Anuluj</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── StatusTab ───────────────────────────────────────────────────────────────
function StatusTab({ users, equipment }) {
  const warehouseItems = equipment.filter(e => e.location==='warehouse' && !e.assigned_to);
  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:18 }}>
        <div className="card" style={{ padding:14, textAlign:'center' }}>
          <div style={{ color:'#22C55E', fontWeight:800, fontSize:28, fontFamily:'DM Mono,monospace' }}>{warehouseItems.length}</div>
          <div style={{ color:'#888', fontSize:12, marginTop:4 }}>W magazynie</div>
        </div>
        <div className="card" style={{ padding:14, textAlign:'center' }}>
          <div style={{ color:'#FBB724', fontWeight:800, fontSize:28, fontFamily:'DM Mono,monospace' }}>{equipment.length-warehouseItems.length}</div>
          <div style={{ color:'#888', fontSize:12, marginTop:4 }}>U fotografów</div>
        </div>
      </div>
      {users.map(user => {
        const userItems = equipment.filter(e => e.location===user.id && !e.assigned_to);
        const userAssigned = equipment.filter(e => e.assigned_to===user.id);
        return (
          <div key={user.id} style={{ marginBottom:14 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
              <Avatar user={user} size={32} />
              <div style={{ flex:1 }}><div style={{ color:'#eee', fontWeight:600, fontSize:14 }}>{user.name}</div></div>
              <div style={{ display:'flex', gap:6 }}>
                {userAssigned.length>0 && <div style={{ background:'#1a1a2a', border:'1px solid #818CF844', borderRadius:6, padding:'3px 8px', color:'#818CF8', fontSize:11 }}>📌 {userAssigned.length}</div>}
                {userItems.length>0 && <div style={{ background:'#FBB72422', border:'1px solid #FBB72444', borderRadius:6, padding:'3px 8px', color:'#FBB724', fontSize:11 }}>📤 {userItems.length}</div>}
              </div>
            </div>
            {[...userAssigned, ...userItems].map(item => (
              <div key={item.id} className="card" style={{ padding:'7px 11px', display:'flex', alignItems:'center', gap:8, marginBottom:3, marginLeft:42, borderColor:item.assigned_to?'#818CF822':'#202020' }}>
                <span style={{ fontSize:15 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
                <div style={{ flex:1, minWidth:0 }}><div style={{ color:'#ccc', fontSize:12, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{item.name}</div></div>
                <span style={{ fontFamily:'DM Mono,monospace', fontSize:10, color:'#666' }}>{item.code}</span>
              </div>
            ))}
            {userAssigned.length===0 && userItems.length===0 && <div style={{ paddingLeft:42, color:'#444', fontSize:12 }}>Brak sprzętu</div>}
          </div>
        );
      })}
      {warehouseItems.length>0 && (
        <div style={{ marginTop:8 }}>
          <div style={{ color:'#888', fontSize:11, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:8 }}>📦 W magazynie ({warehouseItems.length})</div>
          {warehouseItems.map(item => (
            <div key={item.id} className="card" style={{ padding:'8px 12px', display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
              <span style={{ fontSize:16 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
              <div style={{ flex:1, minWidth:0 }}><div style={{ color:'#ccc', fontSize:12, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{item.name}</div></div>
              <span style={{ fontFamily:'DM Mono,monospace', fontSize:10, color:'#666' }}>{item.code}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── DailyReportAdminTab — raport dzienny (zastępuje powiadomienia z Claude) ─
function DailyReportAdminTab({ reports, readIds, onMarkRead, activeAdminId, activeAdminName, onSwitchIdentity, showSwitchIdentity }) {
  const [openId, setOpenId] = useState(null);
  const identityKnown = !!activeAdminId;
  const unreadCount = identityKnown ? reports.filter(r => !readIds.includes(r.id)).length : 0;

  const formatDate = (isoDate) => {
    if (!isoDate) return '';
    const [y,m,d] = isoDate.split('-');
    return `${d}.${m}.${y}`;
  };

  const handleToggle = (report) => {
    const opening = openId !== report.id;
    setOpenId(opening ? report.id : null);
    if (opening) onMarkRead(report.id);
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14, gap:8, flexWrap:'wrap' }}>
        <div style={{ color:'#888', fontSize:13 }}>
          {reports.length} {reports.length===1?'raport':'raportów'}{unreadCount>0 && <span style={{ color:'#FBB724', fontWeight:700 }}> · {unreadCount} nowych</span>}
        </div>
        {activeAdminName ? (
          <div style={{ color:'#666', fontSize:12 }}>
            Widoczne jako: <strong style={{ color:'#aaa' }}>{activeAdminName}</strong>
            {showSwitchIdentity && <button onClick={onSwitchIdentity} className="btn-ghost" style={{ marginLeft:8, padding:'3px 9px', fontSize:11 }}>zmień</button>}
          </div>
        ) : (
          showSwitchIdentity && (
            <div style={{ color:'#666', fontSize:12 }}>
              Tożsamość pominięta
              <button onClick={onSwitchIdentity} className="btn-ghost" style={{ marginLeft:8, padding:'3px 9px', fontSize:11 }}>wybierz</button>
            </div>
          )
        )}
      </div>

      {reports.length===0 && (
        <div style={{ color:'#555', textAlign:'center', padding:40, fontSize:14 }}>Brak raportów — pierwszy pojawi się po pierwszym uruchomieniu raportu dziennego.</div>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {reports.map(r => {
          const isUnread = identityKnown && !readIds.includes(r.id);
          const isOpen = openId === r.id;
          const totals = r.totals || {};
          const checkoutItems = r.checkout_items || [];
          const returnEvents = r.return_events || [];
          const newFeedback = r.new_feedback || [];
          const assignedEquipment = r.assigned_equipment || [];
          return (
            <div key={r.id} className="card" style={{ padding:0, overflow:'hidden', borderColor:isUnread?'#FBB72444':'#202020' }}>
              <div onClick={()=>handleToggle(r)} style={{ padding:'13px 14px', display:'flex', alignItems:'center', gap:10, cursor:'pointer' }}>
                {isUnread && <div style={{ width:8, height:8, borderRadius:4, background:'#FBB724', flexShrink:0 }} />}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ color:'#eee', fontWeight:700, fontSize:14 }}>{formatDate(r.report_date)}</div>
                  <div style={{ color:'#888', fontSize:12, marginTop:2 }}>📤 {r.checkouts_count||0} pobrań · 📥 {r.returns_count||0} zwrotów{newFeedback.length>0 && ` · 📝 ${newFeedback.length} zgłoszeń`}</div>
                </div>
                <span style={{ color:'#555', fontSize:18, transform:isOpen?'rotate(90deg)':'none', transition:'transform .15s' }}>›</span>
              </div>

              {isOpen && (
                <div className="slide-up" style={{ padding:'0 14px 16px', borderTop:'1px solid #1a1a1a' }}>

                  <div style={{ color:'#888', fontSize:11, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', margin:'14px 0 8px' }}>📤 Pobrania tego dnia</div>
                  {checkoutItems.length===0 && <div style={{ color:'#555', fontSize:13, padding:'6px 0' }}>Brak pobrań.</div>}
                  {checkoutItems.map((it, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 0', borderBottom: i<checkoutItems.length-1?'1px solid #1a1a1a':'none' }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ color:'#ccc', fontSize:13 }}>{it.name} <span style={{ color:'#666', fontFamily:'DM Mono,monospace', fontSize:11 }}>{it.code}</span></div>
                        <div style={{ color:'#888', fontSize:12, marginTop:2 }}>{it.user} · pobrano {it.checkoutTime}</div>
                      </div>
                      {it.status==='returned' ? (
                        <div style={{ background:'#1a2a1a', border:'1px solid #22C55E33', borderRadius:6, padding:'3px 8px', color:'#22C55E', fontSize:11, whiteSpace:'nowrap', flexShrink:0 }}>zwrócono {it.returnTime}</div>
                      ) : (
                        <div style={{ background:'#2a2010', border:'1px solid #FBB72433', borderRadius:6, padding:'3px 8px', color:'#FBB724', fontSize:11, whiteSpace:'nowrap', flexShrink:0 }}>nadal na stanie</div>
                      )}
                    </div>
                  ))}

                  <div style={{ color:'#888', fontSize:11, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', margin:'16px 0 8px' }}>📥 Zwroty tego dnia</div>
                  {returnEvents.length===0 && <div style={{ color:'#555', fontSize:13, padding:'6px 0' }}>Brak zwrotów.</div>}
                  {returnEvents.map((it, i) => (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 0' }}>
                      <span style={{ fontSize:15 }}>{CATEGORIES[it.cat]?.icon||'📦'}</span>
                      <div style={{ flex:1, minWidth:0, color:'#ccc', fontSize:13 }}>{it.name} <span style={{ color:'#666', fontFamily:'DM Mono,monospace', fontSize:11 }}>{it.code}</span></div>
                      <div style={{ color:'#888', fontSize:12 }}>{it.user} · {it.time}</div>
                    </div>
                  ))}

                  <div style={{ color:'#888', fontSize:11, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', margin:'16px 0 8px' }}>📝 Nowe zgłoszenia</div>
                  {newFeedback.length===0 && <div style={{ color:'#555', fontSize:13, padding:'6px 0' }}>Brak nowych zgłoszeń.</div>}
                  {newFeedback.map((f, i) => (
                    <div key={i} style={{ padding:'8px 0', borderBottom: i<newFeedback.length-1?'1px solid #1a1a1a':'none' }}>
                      <div style={{ color:'#FBB724', fontSize:11, fontWeight:700 }}>{f.category}</div>
                      <div style={{ color:'#888', fontSize:12, marginTop:1 }}>{f.user}</div>
                      <div style={{ color:'#ccc', fontSize:13, marginTop:3 }}>{f.description}</div>
                    </div>
                  ))}

                  <div style={{ color:'#888', fontSize:11, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', margin:'16px 0 8px' }}>📦 Stan magazynu</div>
                  <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:10 }}>
                    <div style={{ background:'#1a2a1a', border:'1px solid #22C55E33', borderRadius:8, padding:'6px 10px', color:'#22C55E', fontSize:12 }}>W magazynie: {totals.inWarehouse ?? '—'}</div>
                    <div style={{ background:'#2a2010', border:'1px solid #FBB72433', borderRadius:8, padding:'6px 10px', color:'#FBB724', fontSize:12 }}>U fotografów: {totals.withPhotographers ?? '—'}</div>
                    <div style={{ background:'#1a1a2a', border:'1px solid #818CF833', borderRadius:8, padding:'6px 10px', color:'#818CF8', fontSize:12 }}>Na stałe: {totals.assignedPermanently ?? '—'}</div>
                  </div>
                  {assignedEquipment.length>0 && (
                    <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                      {assignedEquipment.map((e,i) => (
                        <div key={i} style={{ display:'flex', gap:8, fontSize:12, color:'#888' }}>
                          <span style={{ flex:1 }}>{e.name} <span style={{ color:'#555', fontFamily:'DM Mono,monospace', fontSize:10 }}>{e.code}</span></span>
                          <span style={{ color:'#818CF8' }}>{e.assignedTo}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── AdminView ───────────────────────────────────────────────────────────────
function AdminView({ users, equipment, feedbackList, adminPassword, dailyReports, reportReads, activeAdminId, activeAdminName, showSwitchIdentity, onSaveUsers, onSaveEquipment, onAssign, onUpdateUser, onUpdateEquipment, onMarkDone, onChangeAdminPassword, onMarkReportRead, onSwitchIdentity, onBack }) {
  const [tab, setTab] = useState('status');
  const unreadReportsCount = activeAdminId ? dailyReports.filter(r => !reportReads.includes(r.id)).length : 0;
  return (
    <div className="fade-in" style={{ padding:'16px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
        <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
        <div>
          <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>Panel Admina</div>
          <div style={{ color:'#888', fontSize:12, marginTop:1 }}>Zarządzaj sprzętem i użytkownikami</div>
        </div>
      </div>
      <div style={{ display:'flex', gap:3, marginBottom:20, background:'#141414', borderRadius:10, padding:4, border:'1px solid #202020', flexWrap:'wrap' }}>
        {[{key:'status',label:'📊 Stan'},{key:'report',label:`📅 Raport${unreadReportsCount>0?` (${unreadReportsCount})`:''}`},{key:'users',label:'👤 Użytkownicy'},{key:'equipment',label:'📦 Sprzęt'},{key:'feedback',label:'📝 Zgłoszenia'},{key:'settings',label:'⚙️ Ustawienia'}].map(t => (
          <button key={t.key} onClick={()=>setTab(t.key)} style={{ flex:'1 1 auto', minWidth:70, padding:'9px 4px', borderRadius:7, border:'none', cursor:'pointer', fontFamily:'Barlow,sans-serif', fontWeight:600, fontSize:12, background:tab===t.key?'#FBB724':'transparent', color:tab===t.key?'#0C0C0C':'#888', transition:'all .15s' }}>{t.label}</button>
        ))}
      </div>
      {tab==='status' && <StatusTab users={users} equipment={equipment} />}
      {tab==='report' && <DailyReportAdminTab reports={dailyReports} readIds={reportReads} onMarkRead={onMarkReportRead} activeAdminId={activeAdminId} activeAdminName={activeAdminName} onSwitchIdentity={onSwitchIdentity} showSwitchIdentity={showSwitchIdentity} />}
      {tab==='users' && <UsersTab users={users} onSaveUsers={onSaveUsers} onUpdateUser={onUpdateUser} />}
      {tab==='equipment' && <EquipmentTab equipment={equipment} onSaveEquipment={onSaveEquipment} onUpdateEquipment={onUpdateEquipment} />}
      {tab==='feedback' && <FeedbackAdminTab feedbackList={feedbackList} onMarkDone={onMarkDone} />}
      {tab==='settings' && <SettingsTab adminPassword={adminPassword} onChangeAdminPassword={onChangeAdminPassword} />}
    </div>
  );
}

// ── LoginView ───────────────────────────────────────────────────────────────
function LoginView({ onLoginWithCredentials, onAdmin }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!login.trim()||!password.trim()) return;
    setLoading(true); setError('');
    const ok = await onLoginWithCredentials(login.trim(), password);
    if (!ok) { setError('Nieprawidłowy login lub hasło'); setPassword(''); }
    setLoading(false);
  };

  return (
    <div className="fade-in" style={{ padding:'0 20px 40px', maxWidth:400, margin:'0 auto' }}>
      <div style={{ textAlign:'center', padding:'50px 0 36px' }}>
        <div style={{ fontSize:48, marginBottom:12 }}>📷</div>
        <div style={{ color:'#fff', fontWeight:800, fontSize:26 }}>Studio Inventory</div>
        <div style={{ color:'#888', fontSize:13, marginTop:6 }}>Zaloguj się do swojego konta</div>
      </div>
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        <div>
          <div style={{ color:'#888', fontSize:12, marginBottom:6 }}>Login</div>
          <input className="admin-input" type="text" placeholder="Twój login" value={login} onChange={e=>{setLogin(e.target.value);setError('');}} onKeyDown={e=>e.key==='Enter'&&handleSubmit()} style={{ fontSize:16, padding:'14px 16px' }} autoCapitalize="none" autoCorrect="off" autoComplete="username" />
        </div>
        <div>
          <div style={{ color:'#888', fontSize:12, marginBottom:6 }}>Hasło</div>
          <input className="admin-input" type="password" placeholder="Twoje hasło" value={password} onChange={e=>{setPassword(e.target.value);setError('');}} onKeyDown={e=>e.key==='Enter'&&handleSubmit()} style={{ fontSize:16, padding:'14px 16px' }} autoComplete="current-password" />
        </div>
        {error && <div className="slide-up" style={{ color:'#F87171', fontSize:13, padding:'10px 14px', background:'#F8717111', borderRadius:8, border:'1px solid #F8717133' }}>⚠️ {error}</div>}
        <button className="btn-primary" onClick={handleSubmit} disabled={!login.trim()||!password.trim()||loading} style={{ marginTop:4 }}>{loading?'Logowanie...':'Zaloguj się →'}</button>
      </div>
      <div style={{ marginTop:32, textAlign:'center' }}>
        <button className="btn-ghost" onClick={onAdmin} style={{ fontSize:12 }}>🔐 Panel Admina</button>
      </div>
    </div>
  );
}

// ── HomeView ────────────────────────────────────────────────────────────────
function HomeView({ user, equipment, history, onAction, onLogout, onAssign, incoming = [] }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const assignedItems = equipment.filter(e => e.assigned_to===user.id);
  const myItems = equipment.filter(e => e.location===user.id && !e.assigned_to);
  const warehouseCount = equipment.filter(e => e.location==='warehouse').length;
  const myHistory = history.filter(h => h.userId===user.id).length;

  return (
    <div className="fade-in" style={{ padding:'20px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      {selectedItem && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', zIndex:500, display:'flex', alignItems:'flex-end', justifyContent:'center' }} onClick={()=>setSelectedItem(null)}>
          <div className="slide-up" onClick={e=>e.stopPropagation()} style={{ background:'#1a1a1a', borderRadius:'16px 16px 0 0', padding:24, width:'100%', maxWidth:480, paddingBottom:40 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
              <span style={{ fontSize:28 }}>{CATEGORIES[selectedItem.cat]?.icon||'📦'}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:'#fff', fontWeight:700, fontSize:15, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{selectedItem.name}</div>
                <div style={{ fontFamily:'DM Mono,monospace', fontSize:12, color:'#666', marginTop:2 }}>{selectedItem.code}</div>
              </div>
            </div>
            {selectedItem.assigned_to===user.id ? (
              <>
                <div style={{ color:'#818CF8', fontSize:13, marginBottom:16, padding:'10px 14px', background:'#818CF811', borderRadius:8, border:'1px solid #818CF822' }}>📌 Ten sprzęt jest przypisany do Ciebie na stałe.</div>
                <button className="btn-primary" onClick={()=>{ onAssign(selectedItem.id, null); setSelectedItem(null); }} style={{ background:'#F87171', marginBottom:10 }}>📤 Zdaj sprzęt i usuń przypisanie</button>
              </>
            ) : (
              <>
                <div style={{ color:'#888', fontSize:13, marginBottom:16, lineHeight:1.5 }}>Przypisz ten sprzęt do swojego konta — będzie Twój na stałe i nie pojawi się w puli do wypożyczenia.</div>
                <button className="btn-primary" onClick={()=>{ onAssign(selectedItem.id, user.id); setSelectedItem(null); }} style={{ marginBottom:10 }}>📌 Przypisz do siebie na stałe</button>
              </>
            )}
            <button className="btn-ghost" onClick={()=>setSelectedItem(null)} style={{ width:'100%', textAlign:'center' }}>Anuluj</button>
          </div>
        </div>
      )}

      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:24 }}>
        <Avatar user={user} size={46} />
        <div style={{ flex:1 }}>
          <div style={{ color:'#888', fontSize:13 }}>Zalogowany jako</div>
          <div style={{ color:'#fff', fontWeight:700, fontSize:16 }}>{user.name}</div>
        </div>
        <button className="btn-ghost" onClick={onLogout} style={{ padding:'6px 10px', fontSize:11 }}>Wyloguj</button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:24 }}>
        {[{val:myItems.length+assignedItems.length, color:'#FBB724', label:'U Ciebie'},{val:warehouseCount, color:'#22C55E', label:'Magazyn'},{val:myHistory, color:'#818CF8', label:'Twoje akcje'}].map(({val,color,label}) => (
          <div key={label} className="card" style={{ padding:14, textAlign:'center' }}>
            <div style={{ color, fontWeight:800, fontSize:28, fontFamily:'DM Mono,monospace', lineHeight:1 }}>{val}</div>
            <div style={{ color:'#888', fontSize:12, marginTop:4 }}>{label}</div>
          </div>
        ))}
      </div>

      {assignedItems.length>0 && (
        <div style={{ marginBottom:18 }}>
          <div style={{ color:'#818CF8', fontSize:12, fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', marginBottom:8 }}>📌 Sprzęt przypisany ({assignedItems.length}) <span style={{ color:'#555', fontWeight:400, fontSize:10, textTransform:'none' }}>— dotknij by zarządzać</span></div>
          {assignedItems.map(item => (
            <div key={item.id} onClick={()=>setSelectedItem(item)} style={{ background:'#141414', border:'1.5px solid #818CF833', borderRadius:10, padding:'10px 13px', display:'flex', alignItems:'center', gap:10, cursor:'pointer', marginBottom:4 }}>
              <span style={{ fontSize:18 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
              <div style={{ flex:1, minWidth:0 }}><div style={{ color:'#ccc', fontSize:13, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{item.name}</div></div>
              <span style={{ fontFamily:'DM Mono,monospace', fontSize:11, color:'#818CF8' }}>{item.code}</span>
              <span style={{ color:'#555', fontSize:18 }}>›</span>
            </div>
          ))}
        </div>
      )}

      {myItems.length>0 && (
        <div style={{ marginBottom:22 }}>
          <div style={{ color:'#888', fontSize:12, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:8 }}>Sprzęt u Ciebie ({myItems.length}) <span style={{ color:'#555', fontWeight:400, fontSize:10, textTransform:'none' }}>— dotknij by przypisać</span></div>
          {myItems.map(item => (
            <div key={item.id} onClick={()=>setSelectedItem(item)} style={{ background:'#141414', border:'1.5px solid #1E1E1E', borderRadius:10, padding:'10px 13px', display:'flex', alignItems:'center', gap:10, cursor:'pointer', marginBottom:5 }}>
              <span style={{ fontSize:18 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
              <div style={{ flex:1, minWidth:0 }}><div style={{ color:'#ccc', fontSize:13, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{item.name}</div></div>
              <span style={{ fontFamily:'DM Mono,monospace', fontSize:11, color:'#888' }}>{item.code}</span>
              <span style={{ color:'#555', fontSize:18 }}>›</span>
            </div>
          ))}
        </div>
      )}

      {incoming.length>0 && (
        <button onClick={()=>onAction('receive')} style={{ width:'100%', textAlign:'left', background:'#1f1a2e', border:'1px solid #A78BFA', borderRadius:12, padding:'14px 16px', marginBottom:16, cursor:'pointer', fontFamily:'Barlow,sans-serif' }}>
          <div style={{ color:'#C4B5FD', fontWeight:700, fontSize:14 }}>📨 {incoming.length===1?'Ktoś chce Ci przekazać sprzęt':`Prośby o przekazanie sprzętu: ${incoming.length}`}</div>
          <div style={{ color:'#A78BFA', fontSize:13, marginTop:4 }}>{incoming.map(r=>`${r.fromName} (${r.count})`).join(', ')} — dotknij, aby potwierdzić lub odrzucić</div>
        </button>
      )}
      <div style={{ color:'#888', fontSize:12, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:10 }}>Akcje</div>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {[
          {action:'checkout', icon:'📤', label:'Pobierz sprzęt', sub:'Z magazynu — zeskanuj QR lub wpisz kod'},
          ...(myItems.length>0?[{action:'return', icon:'📥', label:'Zwróć do magazynu', sub:'Twój sprzęt wraca do magazynu'}]:[]),
          ...(myItems.length>0?[{action:'transfer', icon:'🔁', label:'Przekaż sprzęt', sub:'Kod QR dla kolegi lub prośba do osoby z listy'}]:[]),
          {action:'receive', icon:'📲', label:'Odbierz sprzęt', sub:'Potwierdź prośbę kolegi lub zeskanuj jego kod QR'},
          {action:'catalog', icon:'🔍', label:'Katalog sprzętu', sub:'Zobacz gdzie jest jaki sprzęt'},
          {action:'history', icon:'📋', label:'Historia operacji', sub:`${history.length} ${history.length===1?'operacja':'operacji'}`},
          {action:'feedback', icon:'📝', label:'Zgłoś problem', sub:'Błędy i sugestie trafiają do admina'},
          ...(user.is_admin?[{action:'admin', icon:'🔧', label:'Panel Admina', sub:'Zarządzaj sprzętem i użytkownikami'}]:[]),
        ].map(({action,icon,label,sub}) => (
          <button key={action} className="action-tile" onClick={()=>onAction(action)}>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <span style={{ fontSize:28 }}>{icon}</span>
              <div><div style={{ color:'#eee', fontWeight:700, fontSize:15 }}>{label}</div><div style={{ color:'#888', fontSize:13, marginTop:2 }}>{sub}</div></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── ScanView ────────────────────────────────────────────────────────────────
function ScanView({ user, equipment, users, mode, onConfirm, onBack }) {
  const [codeInput, setCodeInput] = useState('');
  const [cart, setCart] = useState([]);
  const [flashId, setFlashId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  const mc = mode==='checkout'
    ? {title:'Pobierz sprzęt', verb:'Pobierz', color:'#FBB724', icon:'📤', source:'magazyn'}
    : {title:'Zwróć sprzęt', verb:'Zwróć', color:'#34D399', icon:'📥', source:'sprzęt u Ciebie'};

  const availableItems = mode==='checkout'
    ? equipment.filter(e => e.location==='warehouse' && !e.assigned_to)
    : equipment.filter(e => e.location===user.id && !e.assigned_to);

  const tryAddCode = (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return {ok:false, msg:'Pusty kod'};
    const item = availableItems.find(e => e.code===code);
    if (!item) {
      const exists = equipment.find(e => e.code===code);
      if (exists) {
        if (exists.assigned_to) return {ok:false, msg:`Sprzęt przypisany do ${getLocationLabel(exists.assigned_to, users)}`};
        return {ok:false, msg:mode==='checkout'?`Nie w magazynie (u: ${getLocationLabel(exists.location, users)})`:`Nie u Ciebie`};
      }
      return {ok:false, msg:'Nieznany kod'};
    }
    if (cart.find(c => c.id===item.id)) return {ok:false, msg:'Już dodany'};
    setCart(prev => [...prev, item]);
    setFlashId(item.id); setTimeout(()=>setFlashId(null), 500);
    return {ok:true, msg:item.name};
  };

  const handleAddByCode = () => {
    const result = tryAddCode(codeInput);
    if (!result.ok) { setErrorMsg(result.msg); setTimeout(()=>setErrorMsg(''),3000); }
    else setCodeInput('');
  };

  const handleItemClick = (item) => {
    if (cart.find(c=>c.id===item.id)) setCart(cart.filter(c=>c.id!==item.id));
    else { setCart([...cart, item]); setFlashId(item.id); setTimeout(()=>setFlashId(null),400); }
  };

  const handleConfirm = () => { onConfirm({mode, cart}); setConfirmed(true); };

  if (confirmed) return (
    <div className="fade-in" style={{ padding:24, maxWidth:480, margin:'0 auto', minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14 }}>
      <div style={{ width:72, height:72, borderRadius:36, background:'#1a2a1a', border:'2px solid #22C55E', display:'flex', alignItems:'center', justifyContent:'center', fontSize:34 }}>✅</div>
      <div style={{ color:'#fff', fontWeight:800, fontSize:22 }}>Gotowe!</div>
      <div style={{ color:'#888', fontSize:14 }}>{mode==='checkout'?'Pobrano':'Zwrócono'} {cart.length} {cart.length===1?'element':cart.length<5?'elementy':'elementów'}</div>
      <button className="btn-primary" onClick={onBack} style={{ marginTop:8 }}>← Powrót do menu</button>
    </div>
  );

  return (
    <>
      {scannerOpen && <QRScannerModal onScan={tryAddCode} onClose={()=>setScannerOpen(false)} scannedCount={cart.length} />}
      <div style={{ padding:'16px 20px 200px', maxWidth:480, margin:'0 auto' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
          <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
          <div style={{ flex:1 }}>
            <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>{mc.title}</div>
            <div style={{ color:'#888', fontSize:13, marginTop:1 }}>Źródło: {mc.source}</div>
          </div>
          {cart.length>0 && <div style={{ background:mc.color+'22', color:mc.color, fontFamily:'DM Mono,monospace', fontWeight:700, fontSize:15, width:36, height:36, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>{cart.length}</div>}
        </div>
        <button className="btn-scan" onClick={()=>setScannerOpen(true)} style={{ width:'100%', padding:'18px', marginBottom:12, fontSize:16 }}>📷 Skanuj kod QR aparatem</button>
        <div className="card" style={{ padding:12, marginBottom:14 }}>
          <div style={{ color:'#888', fontSize:12, marginBottom:8, letterSpacing:'.05em', textTransform:'uppercase' }}>Lub wpisz kod ręcznie</div>
          <div style={{ display:'flex', gap:8 }}>
            <input type="text" className="code-input" placeholder="KOD-001" value={codeInput} onChange={e=>{setCodeInput(e.target.value);setErrorMsg('');}} onKeyDown={e=>e.key==='Enter'&&handleAddByCode()} />
            <button className="btn-primary" onClick={handleAddByCode} disabled={!codeInput.trim()} style={{ width:'auto', padding:'0 20px', flexShrink:0, fontSize:13 }}>Dodaj</button>
          </div>
          {errorMsg && <div className="slide-up" style={{ color:'#F87171', fontSize:13, marginTop:8 }}>⚠️ {errorMsg}</div>}
        </div>
        <div style={{ color:'#888', fontSize:12, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:10 }}>Lub wybierz z listy ({availableItems.length})</div>
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {availableItems.length===0 && <div style={{ color:'#555', textAlign:'center', padding:40, fontSize:14 }}>{mode==='checkout'?'Magazyn jest pusty':'Nie masz żadnego sprzętu'}</div>}
          {availableItems.map(item => {
            const inCart = !!cart.find(c=>c.id===item.id);
            return (
              <div key={item.id} className={`scannable-item${inCart?' in-cart':''}${flashId===item.id?' flash':''}`} onClick={()=>handleItemClick(item)}>
                <span style={{ fontSize:22 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ color:inCart?'#86EFAC':'#ccc', fontSize:13, fontWeight:500 }}>{item.name}</div>
                  <div style={{ fontFamily:'DM Mono,monospace', fontSize:11, color:'#888', marginTop:3 }}>{item.code}</div>
                </div>
                <div style={{ width:24, height:24, borderRadius:12, border:`2px solid ${inCart?'#22C55E':'#252525'}`, background:inCart?'#22C55E':'transparent', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:'#0A0A0A', fontWeight:800, flexShrink:0 }}>{inCart&&'✓'}</div>
              </div>
            );
          })}
        </div>
        {cart.length>0 && (
          <div className="slide-up" style={{ position:'fixed', bottom:0, left:'50%', transform:'translateX(-50%)', width:'100%', maxWidth:480, padding:'12px 20px 20px', background:'linear-gradient(to top, #0C0C0C 80%, transparent)' }}>
            <div className="card" style={{ padding:'10px 13px', marginBottom:8 }}>
              <div style={{ color:'#eee', fontSize:13, fontWeight:600 }}>Wybrano: {cart.length} {cart.length===1?'element':cart.length<5?'elementy':'elementów'}</div>
              <div style={{ color:'#888', fontSize:11, fontFamily:'DM Mono,monospace', marginTop:3 }}>{cart.map(i=>i.code).join(' · ')}</div>
            </div>
            <button className="btn-primary" onClick={handleConfirm} style={{ background:mc.color }}>{mc.icon} {mc.verb} {cart.length} {cart.length===1?'element':cart.length<5?'elementy':'elementów'} →</button>
          </div>
        )}
      </div>
    </>
  );
}

// ── CatalogView ─────────────────────────────────────────────────────────────
function CatalogView({ equipment, users, onBack }) {
  const [query, setQuery] = useState('');
  const filtered = equipment.filter(e => !query || e.name.toLowerCase().includes(query.toLowerCase()) || e.code.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="fade-in" style={{ padding:'16px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:18 }}>
        <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
        <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>Katalog sprzętu</div>
      </div>
      <input className="search-input" placeholder="🔍 Szukaj po nazwie lub kodzie..." value={query} onChange={e=>setQuery(e.target.value)} style={{ marginBottom:14 }} />
      <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
        {filtered.map(item => {
          const isWarehouse = item.location==='warehouse';
          const assignedUser = item.assigned_to ? users.find(u=>u.id===item.assigned_to) : null;
          return (
            <div key={item.id} className="card" style={{ padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
              <span style={{ fontSize:24 }}>{CATEGORIES[item.cat]?.icon||'📦'}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ color:'#ddd', fontSize:13, fontWeight:600 }}>{item.name}</div>
                <div style={{ fontFamily:'DM Mono,monospace', fontSize:11, color:'#888', marginTop:3 }}>{item.code}</div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:3 }}>
                {assignedUser && <div style={{ padding:'2px 7px', borderRadius:5, fontSize:10, fontWeight:600, background:'#1a1a2a', color:'#818CF8', border:'1px solid #818CF833', whiteSpace:'nowrap' }}>📌 {assignedUser.name}</div>}
                <div style={{ padding:'3px 9px', borderRadius:6, fontSize:11, fontWeight:600, background:isWarehouse?'#1a2a1a':'#2a2a1a', color:isWarehouse?'#22C55E':'#FBB724', border:`1px solid ${isWarehouse?'#22C55E33':'#FBB72433'}`, whiteSpace:'nowrap' }}>{getLocationLabel(item.location, users)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── HistoryView ─────────────────────────────────────────────────────────────
function HistoryView({ history, users, onBack }) {
  const [filterUser, setFilterUser] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc');
  const filtered = [...history].filter(tx => filterUser==='all'||tx.userId===filterUser).filter(tx => filterType==='all'||tx.mode===filterType);
  const displayed = sortOrder==='desc' ? [...filtered].reverse() : filtered;
  const selectStyle = { background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:8, padding:'8px 10px', color:'#ddd', fontSize:12, outline:'none', fontFamily:'Barlow,sans-serif', cursor:'pointer', flex:1 };
  return (
    <div className="fade-in" style={{ padding:'16px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
        <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
        <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>Historia operacji</div>
        <div style={{ color:'#888', fontSize:12, marginLeft:'auto' }}>{displayed.length}/{history.length}</div>
      </div>
      <div style={{ display:'flex', gap:6, marginBottom:14, flexWrap:'wrap' }}>
        <select value={filterUser} onChange={e=>setFilterUser(e.target.value)} style={selectStyle}>
          <option value="all">Wszyscy</option>
          {users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={selectStyle}>
          <option value="all">Wszystkie operacje</option>
          <option value="checkout">📤 Tylko pobrano</option>
          <option value="return">📥 Tylko zwrócono</option>
          <option value="transfer">🔁 Tylko przekazano</option>
        </select>
        <button onClick={()=>setSortOrder(o=>o==='desc'?'asc':'desc')} style={{ background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:8, padding:'8px 12px', color:'#aaa', fontSize:12, cursor:'pointer', fontFamily:'Barlow,sans-serif', flexShrink:0 }}>
          {sortOrder==='desc'?'↓ Najnowsze':'↑ Najstarsze'}
        </button>
      </div>
      {displayed.length===0 ? (
        <div style={{ color:'#555', textAlign:'center', padding:60, fontSize:14 }}>📋<br/><br/>Brak operacji</div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {displayed.map((tx) => {
            const user = users.find(u=>u.id===tx.userId);
            const isCheckout = tx.mode==='checkout';
            const isTransfer = tx.mode==='transfer';
            const toName = isTransfer ? (users.find(u=>u.id===tx.items?.[0]?.to)?.name||'?') : '';
            const mColor = isTransfer?'#A78BFA':isCheckout?'#FBB724':'#22C55E';
            const mBg = isTransfer?'#1f1a2e':isCheckout?'#2a2210':'#1a2a1a';
            return (
              <div key={tx.dbId||tx.time} className="card" style={{ padding:'12px 14px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                  <div style={{ width:32, height:32, borderRadius:8, background:mBg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>{isTransfer?'🔁':isCheckout?'📤':'📥'}</div>
                  <div style={{ flex:1 }}>
                    <span style={{ color:mColor, fontSize:11, fontWeight:700, textTransform:'uppercase' }}>{isTransfer?`Przekazano → ${toName}`:isCheckout?'Pobrano':'Zwrócono'}</span>
                    <div style={{ color:'#ccc', fontSize:13, fontWeight:600, marginTop:2 }}>{user?.name||'Użytkownik'}</div>
                  </div>
                  <div style={{ color:'#666', fontSize:10, fontFamily:'DM Mono,monospace', textAlign:'right' }}>{tx.time}</div>
                </div>
                <div style={{ paddingLeft:42 }}>
                  {tx.items.map(item => (
                    <div key={item.id} style={{ display:'flex', alignItems:'center', gap:8, fontSize:13, color:'#888', padding:'2px 0' }}>
                      <span>{CATEGORIES[item.cat]?.icon||'📦'}</span>
                      <span style={{ flex:1 }}>{item.name}</span>
                      <span style={{ fontFamily:'DM Mono,monospace', fontSize:10, color:'#666' }}>{item.code}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}


// ── Przekazywanie sprzętu ───────────────────────────────────────────────────
// Dwie drogi: (1) kod QR — odbiorca skanuje i potwierdza, (2) prośba do wybranej osoby —
// sprzęt zostaje u nadawcy, dopóki odbiorca nie potwierdzi (tabela transfer_requests).
const TRANSFER_TTL = 10*60*1000;
const REQUEST_TTL = 2*60*60*1000;
const isFreshRequest = (r) => r.status==='pending' && (!r.created_at || Date.now() - new Date(r.created_at).getTime() < REQUEST_TTL);
const plPlural = (n) => n===1?'element':n<5?'elementy':'elementów';

function TransferView({ user, users, equipment, requests, onBack, onRequest, onCancelRequest, onRefresh }) {
  const myItems = equipment.filter(e => e.location===user.id && !e.assigned_to);
  const startCount = useRef(myItems.length);
  const [token, setToken] = useState(() => `TRF:${user.id}:${Date.now()}`);
  const [left, setLeft] = useState(TRANSFER_TTL);
  const expiresAt = parseInt(token.split(':').pop(), 10) + TRANSFER_TTL;
  const [picked, setPicked] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const others = users.filter(u => u.id!==user.id);
  const outgoing = requests.find(r => r.from_user===user.id && isFreshRequest(r));
  const outgoingTo = outgoing ? users.find(u => u.id===outgoing.to_user) : null;

  // Na tym ekranie odświeżamy stan często, żeby od razu widać było odbiór sprzętu.
  useEffect(() => {
    onRefresh();
    const t = setInterval(onRefresh, 3000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, expiresAt - Date.now())), 1000);
    setLeft(Math.max(0, expiresAt - Date.now()));
    return () => clearInterval(t);
  }, [expiresAt]);

  const sendRequest = async () => {
    if (busy || !picked || myItems.length===0) return;
    setBusy(true); setErr('');
    const ok = await onRequest({ fromUserId:user.id, toUserId:picked.id, items:myItems });
    if (ok) setPicked(null); else setErr('Nie udało się wysłać prośby. Sprawdź połączenie i spróbuj ponownie.');
    setBusy(false);
  };

  const cancel = async () => {
    if (busy || !outgoing) return;
    setBusy(true);
    await onCancelRequest(outgoing);
    setBusy(false);
  };

  const handedOver = startCount.current>0 && myItems.length===0;
  const mm = String(Math.floor(left/60000));
  const ss = String(Math.floor((left%60000)/1000)).padStart(2,'0');

  if (handedOver) return (
    <div className="fade-in" style={{ padding:'60px 20px', maxWidth:480, margin:'0 auto', textAlign:'center' }}>
      <div style={{ fontSize:56, marginBottom:16 }}>✅</div>
      <div style={{ color:'#fff', fontWeight:700, fontSize:20, marginBottom:8 }}>Sprzęt przekazany</div>
      <div style={{ color:'#888', fontSize:14, marginBottom:28 }}>Odbiorca potwierdził przyjęcie.</div>
      <button className="btn-primary" onClick={onBack}>Wróć do ekranu głównego</button>
    </div>
  );

  const itemList = (
    <div className="card" style={{ padding:14 }}>
      <div style={{ color:'#888', fontSize:12, marginBottom:8 }}>Do przekazania: {myItems.length} {plPlural(myItems.length)}</div>
      {myItems.map(i => (
        <div key={i.id} style={{ display:'flex', gap:8, fontSize:13, color:'#999', padding:'2px 0' }}>
          <span>{CATEGORIES[i.cat]?.icon||'📦'}</span><span style={{ flex:1 }}>{i.name}</span>
          <span style={{ fontFamily:'DM Mono,monospace', fontSize:10, color:'#666' }}>{i.code}</span>
        </div>
      ))}
      {myItems.length===0 && <div style={{ color:'#555', fontSize:13 }}>Nie masz sprzętu do przekazania</div>}
    </div>
  );

  return (
    <div className="fade-in" style={{ padding:'16px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
        <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
        <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>🔁 Przekaż sprzęt</div>
      </div>

      {outgoing ? (
        <div>
          <div className="card" style={{ padding:16, marginBottom:16, border:'1px solid #A78BFA55' }}>
            <div style={{ fontSize:28, marginBottom:6 }}>⏳</div>
            <div style={{ color:'#fff', fontWeight:700, fontSize:16, marginBottom:4 }}>Czekam na potwierdzenie od: {outgoingTo?.name||'?'}</div>
            <div style={{ color:'#888', fontSize:13, lineHeight:1.5 }}>Sprzęt zostaje na Twoim koncie, dopóki {outgoingTo?.name||'odbiorca'} nie potwierdzi przyjęcia w aplikacji (📲 Odbierz sprzęt).</div>
          </div>
          {itemList}
          <button className="btn-ghost" onClick={cancel} disabled={busy} style={{ width:'100%', marginTop:14 }}>{busy?'Anuluję...':'✕ Anuluj przekazanie'}</button>
        </div>
      ) : picked ? (
        <div>
          <div className="card" style={{ padding:16, marginBottom:16 }}>
            <div style={{ color:'#888', fontSize:12, marginBottom:4 }}>Prośba o przejęcie sprzętu</div>
            <div style={{ color:'#fff', fontWeight:700, fontSize:16 }}>{myItems.length} {plPlural(myItems.length)} → {picked.name}</div>
          </div>
          {itemList}
          <div style={{ color:'#888', fontSize:12, margin:'14px 0' }}>{picked.name} dostanie powiadomienie w aplikacji. Sprzęt zostanie u Ciebie, dopóki nie potwierdzi przyjęcia.</div>
          {err && <div style={{ color:'#F87171', fontSize:13, marginBottom:10 }}>{err}</div>}
          <button className="btn-primary" onClick={sendRequest} disabled={busy||myItems.length===0} style={{ opacity:busy?0.6:1, marginBottom:10 }}>{busy?'Wysyłam...':'📨 Wyślij prośbę'}</button>
          <button className="btn-ghost" onClick={()=>setPicked(null)} style={{ width:'100%' }}>Wróć</button>
        </div>
      ) : (
        <div>
          <div style={{ color:'#aaa', fontSize:13, marginBottom:14, lineHeight:1.5 }}>
            Poproś kolegę, aby w swojej aplikacji wybrał <b style={{ color:'#fff' }}>📲 Odbierz sprzęt</b> i zeskanował ten kod.
          </div>
          <div style={{ background:'#fff', borderRadius:16, padding:18, display:'flex', flexDirection:'column', alignItems:'center', marginBottom:14, opacity:left===0?0.15:1 }}>
            <QRCodeSVG value={token} size={240} level="M" includeMargin={false} />
          </div>
          {left>0 ? (
            <div style={{ textAlign:'center', color:'#888', fontSize:13, marginBottom:16 }}>Kod ważny jeszcze {mm}:{ss}</div>
          ) : (
            <button className="btn-primary" onClick={()=>setToken(`TRF:${user.id}:${Date.now()}`)} style={{ marginBottom:16 }}>🔄 Wygeneruj nowy kod</button>
          )}
          {itemList}
          <div style={{ display:'flex', alignItems:'center', gap:10, margin:'22px 0 12px', color:'#666', fontSize:12 }}>
            <div style={{ flex:1, height:1, background:'#2a2a2a' }} />LUB WYŚLIJ PROŚBĘ DO OSOBY<div style={{ flex:1, height:1, background:'#2a2a2a' }} />
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {others.map(u => (
              <button key={u.id} onClick={()=>setPicked(u)} disabled={myItems.length===0} className="card" style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', cursor:'pointer', textAlign:'left', width:'100%', color:'#fff', fontFamily:'Barlow,sans-serif' }}>
                <Avatar user={u} size={34} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:14 }}>{u.name}</div>
                  <div style={{ color:'#666', fontSize:12 }}>{u.role}</div>
                </div>
                <span style={{ color:'#666' }}>›</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ReceiveView({ user, users, equipment, requests, onBack, onTransfer, onAccept, onDecline, onRefresh }) {
  const [scanning, setScanning] = useState(false);
  const [pendingFrom, setPendingFrom] = useState(null); // użytkownik, którego kod zeskanowano
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onRefresh();
    const t = setInterval(onRefresh, 3000);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const incoming = requests.filter(r => r.to_user===user.id && isFreshRequest(r));
  const scanItems = pendingFrom ? equipment.filter(e => e.location===pendingFrom.id && !e.assigned_to) : [];

  const handleScan = (code) => {
    const m = /^TRF:(.+):(\d+)$/.exec(code);
    if (!m) return { ok:false, msg:'To nie jest kod przekazania sprzętu' };
    const from = users.find(u => u.id.toUpperCase()===m[1]);
    if (!from) return { ok:false, msg:'Nieznany użytkownik' };
    if (from.id===user.id) return { ok:false, msg:'To Twój własny kod' };
    if (Date.now() - parseInt(m[2],10) > TRANSFER_TTL) return { ok:false, msg:'Kod wygasł — poproś o nowy' };
    if (!equipment.some(e => e.location===from.id && !e.assigned_to)) return { ok:false, msg:`${from.name} nie ma sprzętu do przekazania` };
    setPendingFrom(from);
    setScanning(false);
    return { ok:true };
  };

  const finish = (moved, total, name) => {
    if (moved===0) setError(`Ten sprzęt nie jest już u: ${name}. Jego stan zmienił się w międzyczasie — odśwież i spróbuj ponownie.`);
    else setDone({ name, count:moved, total });
  };

  const confirmScan = async () => {
    if (busy || !pendingFrom || scanItems.length===0) return;
    setBusy(true); setError('');
    try {
      const r = await onTransfer({ fromUserId:pendingFrom.id, toUserId:user.id, items:scanItems });
      finish(r.moved, r.total, pendingFrom.name);
    } catch(e) { setError('Nie udało się zapisać. Spróbuj ponownie.'); }
    setBusy(false);
  };

  const accept = async (req, fromName) => {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const r = await onAccept(req);
      if (r.gone) setError('Ta prośba nie jest już aktualna (została anulowana lub obsłużona).');
      else finish(r.moved, r.total, fromName);
    } catch(e) { setError('Nie udało się zapisać. Spróbuj ponownie.'); }
    setBusy(false);
  };

  const decline = async (req) => {
    if (busy) return;
    setBusy(true);
    try { await onDecline(req); } catch(e) {}
    setBusy(false);
  };

  if (done) return (
    <div className="fade-in" style={{ padding:'60px 20px', maxWidth:480, margin:'0 auto', textAlign:'center' }}>
      <div style={{ fontSize:56, marginBottom:16 }}>✅</div>
      <div style={{ color:'#fff', fontWeight:700, fontSize:20, marginBottom:8 }}>Odebrano sprzęt</div>
      <div style={{ color:'#888', fontSize:14, marginBottom:done.total>done.count?10:28 }}>{done.count} {plPlural(done.count)} od: {done.name}</div>
      {done.total>done.count && <div style={{ color:'#FBB724', fontSize:13, marginBottom:28 }}>⚠️ {done.total-done.count} {plPlural(done.total-done.count)} nie zostało przekazanych — zmieniły właściciela w międzyczasie.</div>}
      <button className="btn-primary" onClick={onBack}>Wróć do ekranu głównego</button>
    </div>
  );

  return (
    <div className="fade-in" style={{ padding:'16px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      {scanning && <QRScannerModal onScan={handleScan} onClose={()=>setScanning(false)} scannedCount={0} />}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
        <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
        <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>📲 Odbierz sprzęt</div>
      </div>
      {error && <div style={{ color:'#F87171', fontSize:13, marginBottom:12, lineHeight:1.5 }}>{error}</div>}

      {pendingFrom ? (
        <div>
          <div className="card" style={{ padding:16, marginBottom:16 }}>
            <div style={{ color:'#888', fontSize:12, marginBottom:4 }}>Odbierasz od</div>
            <div style={{ color:'#fff', fontWeight:700, fontSize:16, marginBottom:10 }}>{pendingFrom.name} · {scanItems.length} {plPlural(scanItems.length)}</div>
            {scanItems.map(i => (
              <div key={i.id} style={{ display:'flex', gap:8, fontSize:13, color:'#999', padding:'2px 0' }}>
                <span>{CATEGORIES[i.cat]?.icon||'📦'}</span><span style={{ flex:1 }}>{i.name}</span>
                <span style={{ fontFamily:'DM Mono,monospace', fontSize:10, color:'#666' }}>{i.code}</span>
              </div>
            ))}
            {scanItems.length===0 && <div style={{ color:'#F87171', fontSize:13 }}>{pendingFrom.name} nie ma już sprzętu do przekazania.</div>}
          </div>
          <button className="btn-primary" onClick={confirmScan} disabled={busy||scanItems.length===0} style={{ opacity:(busy||scanItems.length===0)?0.5:1, marginBottom:10 }}>{busy?'Zapisuję...':'✅ Potwierdź odbiór'}</button>
          <button className="btn-ghost" onClick={()=>setPendingFrom(null)} style={{ width:'100%' }}>Anuluj</button>
        </div>
      ) : (
        <div>
          {incoming.length>0 && (
            <div style={{ marginBottom:20 }}>
              <div style={{ color:'#888', fontSize:12, fontWeight:700, letterSpacing:'.1em', textTransform:'uppercase', marginBottom:10 }}>Prośby o przejęcie sprzętu</div>
              {incoming.map(req => {
                const from = users.find(u => u.id===req.from_user);
                const ids = Array.isArray(req.item_ids) ? req.item_ids : [];
                const items = equipment.filter(e => ids.includes(e.id) && e.location===req.from_user && !e.assigned_to);
                return (
                  <div key={req.id} className="card" style={{ padding:14, marginBottom:10, border:'1px solid #A78BFA55' }}>
                    <div style={{ color:'#fff', fontWeight:700, fontSize:15, marginBottom:8 }}>{from?.name||'?'} chce Ci przekazać {items.length} {plPlural(items.length)}</div>
                    {items.map(i => (
                      <div key={i.id} style={{ display:'flex', gap:8, fontSize:13, color:'#999', padding:'2px 0' }}>
                        <span>{CATEGORIES[i.cat]?.icon||'📦'}</span><span style={{ flex:1 }}>{i.name}</span>
                        <span style={{ fontFamily:'DM Mono,monospace', fontSize:10, color:'#666' }}>{i.code}</span>
                      </div>
                    ))}
                    {items.length===0 && <div style={{ color:'#888', fontSize:13 }}>Ta prośba jest nieaktualna — sprzęt nie jest już u nadawcy.</div>}
                    <div style={{ display:'flex', gap:8, marginTop:12 }}>
                      {items.length>0 && <button className="btn-primary" onClick={()=>accept(req, from?.name||'?')} disabled={busy} style={{ flex:1, opacity:busy?0.6:1 }}>✅ Przyjmuję</button>}
                      <button className="btn-ghost" onClick={()=>decline(req)} disabled={busy} style={{ flex:items.length>0?'0 0 auto':1, padding:'10px 16px' }}>{items.length>0?'Odrzuć':'Usuń'}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ color:'#aaa', fontSize:13, marginBottom:14, lineHeight:1.5 }}>Albo zeskanuj kod QR kolegi: wybiera u siebie <b style={{ color:'#fff' }}>🔁 Przekaż sprzęt</b> i pokazuje kod.</div>
          <button className="btn-scan" onClick={()=>setScanning(true)} style={{ width:'100%', padding:'18px', fontSize:16 }}>📷 Skanuj kod przekazania</button>
        </div>
      )}
    </div>
  );
}

// ── FeedbackView — formularz zgłoszenia ─────────────────────────────────────
function FeedbackView({ user, onBack, onSubmit }) {
  const [category, setCategory] = useState('blad');
  const [description, setDescription] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const categories = [
    { value:'blad',      label:'🔴 Błąd w aplikacji' },
    { value:'skaner',    label:'📷 Problem ze skanerem' },
    { value:'sprzet',    label:'📦 Brakujący sprzęt w systemie' },
    { value:'sugestia',  label:'💡 Sugestia / pomysł' },
    { value:'inne',      label:'📝 Inne' },
  ];

  const handleSubmit = async () => {
    if (!description.trim()) return;
    setSending(true);
    await onSubmit({ userId: user.id, userName: user.name, category, description: description.trim() });
    setSent(true);
    setSending(false);
  };

  if (sent) return (
    <div className="fade-in" style={{ padding:24, maxWidth:480, margin:'0 auto', minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
      <div style={{ width:72, height:72, borderRadius:36, background:'#1a2a1a', border:'2px solid #22C55E', display:'flex', alignItems:'center', justifyContent:'center', fontSize:34 }}>✅</div>
      <div style={{ color:'#fff', fontWeight:800, fontSize:22 }}>Dziękujemy!</div>
      <div style={{ color:'#888', fontSize:14, textAlign:'center' }}>Twoje zgłoszenie zostało wysłane. Zajmiemy się nim wkrótce.</div>
      <button className="btn-primary" onClick={onBack} style={{ marginTop:8 }}>← Powrót do menu</button>
    </div>
  );

  return (
    <div className="fade-in" style={{ padding:'16px 20px 40px', maxWidth:480, margin:'0 auto' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
        <button className="btn-ghost" onClick={onBack} style={{ padding:'8px 12px' }}>←</button>
        <div>
          <div style={{ color:'#fff', fontWeight:700, fontSize:17 }}>Zgłoś problem</div>
          <div style={{ color:'#888', fontSize:12, marginTop:1 }}>Błędy i sugestie trafiają bezpośrednio do admina</div>
        </div>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        <div>
          <div style={{ color:'#888', fontSize:12, marginBottom:8 }}>Kategoria</div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {categories.map(c => (
              <div key={c.value} onClick={() => setCategory(c.value)} style={{ padding:'11px 14px', borderRadius:10, border:`1.5px solid ${category===c.value?'#FBB724':'#252525'}`, background:category===c.value?'#FBB72411':'#141414', cursor:'pointer', color:category===c.value?'#FBB724':'#aaa', fontSize:14, fontWeight:category===c.value?600:400, transition:'all .15s' }}>
                {c.label}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ color:'#888', fontSize:12, marginBottom:8 }}>Opis *</div>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Opisz dokładnie co się wydarzyło lub co chciałbyś zmienić..."
            style={{ width:'100%', minHeight:140, background:'#1a1a1a', border:'1px solid #2a2a2a', borderRadius:10, padding:14, color:'#ddd', fontFamily:'Barlow,sans-serif', fontSize:14, outline:'none', resize:'vertical', lineHeight:1.6 }}
          />
        </div>

        <button className="btn-primary" onClick={handleSubmit} disabled={!description.trim() || sending}>
          {sending ? 'Wysyłanie...' : '📤 Wyślij zgłoszenie'}
        </button>
      </div>
    </div>
  );
}

// ── FeedbackAdminTab — widok zgłoszeń w panelu admina ───────────────────────
function FeedbackAdminTab({ feedbackList, onMarkDone }) {
  const [filter, setFilter] = useState('new');

  const categoryLabels = {
    blad:'🔴 Błąd', skaner:'📷 Skaner', sprzet:'📦 Sprzęt', sugestia:'💡 Sugestia', inne:'📝 Inne'
  };

  const filtered = feedbackList.filter(f => filter === 'all' || f.status === filter);

  const newCount = feedbackList.filter(f => f.status === 'new').length;

  return (
    <div>
      <div style={{ display:'flex', gap:6, marginBottom:16 }}>
        {[{key:'new', label:`Nowe (${newCount})`}, {key:'done', label:'Zamknięte'}, {key:'all', label:'Wszystkie'}].map(t => (
          <button key={t.key} onClick={() => setFilter(t.key)} style={{ flex:1, padding:'8px 4px', borderRadius:8, border:`1px solid ${filter===t.key?'#FBB724':'#252525'}`, background:filter===t.key?'#FBB72411':'transparent', color:filter===t.key?'#FBB724':'#888', fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'Barlow,sans-serif' }}>{t.label}</button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ color:'#555', textAlign:'center', padding:40, fontSize:14 }}>Brak zgłoszeń</div>
      )}

      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {filtered.map(f => (
          <div key={f.id} className="card" style={{ padding:'12px 14px', borderColor: f.status==='new'?'#FBB72433':'#202020' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <div style={{ flex:1 }}>
                <div style={{ color:'#FBB724', fontSize:11, fontWeight:700 }}>{categoryLabels[f.category]||f.category}</div>
                <div style={{ color:'#888', fontSize:12, marginTop:2 }}>{f.user_name} · {new Date(f.created_at).toLocaleDateString('pl-PL', {day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'})}</div>
              </div>
              {f.status === 'new' && (
                <button onClick={() => onMarkDone(f.id)} style={{ background:'#1a2a1a', border:'1px solid #22C55E44', borderRadius:6, padding:'5px 10px', color:'#22C55E', fontSize:11, cursor:'pointer', fontFamily:'Barlow,sans-serif', flexShrink:0 }}>✓ Zamknij</button>
              )}
              {f.status === 'done' && (
                <div style={{ color:'#444', fontSize:11 }}>Zamknięte</div>
              )}
            </div>
            <div style={{ color:'#ccc', fontSize:13, lineHeight:1.5, paddingTop:8, borderTop:'1px solid #1a1a1a' }}>{f.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsTab({ adminPassword, onChangeAdminPassword }) {
  const [newPassword, setNewPassword] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!newPassword.trim()) return;
    await onChangeAdminPassword(newPassword.trim());
    setNewPassword('');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div className="card" style={{ padding:16, marginBottom:16 }}>
        <div style={{ color:'#fff', fontWeight:700, fontSize:14, marginBottom:4 }}>Hasło Panelu Admina</div>
        <div style={{ color:'#888', fontSize:12, marginBottom:14, lineHeight:1.5 }}>
          To hasło otwiera „🔐 Panel Admina" bezpośrednio z ekranu logowania (bez logowania na konto użytkownika). Widoczne jest tylko tutaj, dla administratorów już zalogowanych na swoje konto.
        </div>
        <div style={{ background:'#0A0A0A', border:'1px solid #202020', borderRadius:8, padding:'10px 12px', color:'#FBB724', fontSize:15, fontWeight:700, letterSpacing:1, marginBottom:16 }}>
          {adminPassword}
        </div>
        <div style={{ color:'#888', fontSize:12, fontWeight:600, marginBottom:6 }}>Zmień hasło</div>
        <div style={{ display:'flex', gap:8 }}>
          <input
            className="admin-input"
            type="text"
            placeholder="Nowe hasło"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            onKeyDown={e => e.key==='Enter' && handleSave()}
            style={{ flex:1, fontSize:14, padding:'10px 12px' }}
          />
          <button className="btn-primary" onClick={handleSave} disabled={!newPassword.trim()} style={{ padding:'10px 16px', flexShrink:0 }}>Zapisz</button>
        </div>
        {saved && <div style={{ color:'#22C55E', fontSize:12, marginTop:10 }}>✓ Hasło zostało zmienione</div>}
      </div>
      <div style={{ color:'#555', fontSize:12, lineHeight:1.6, padding:'0 4px' }}>
        Jeśli zapomnisz tego hasła: zaloguj się na swoje własne konto (jeśli masz uprawnienia administratora — „🔧 Panel Admina" na ekranie głównym) i wróć do tej zakładki, żeby je zobaczyć lub zmienić.
      </div>
    </div>
  );
}

// ── App Root ────────────────────────────────────────────────────────────────
export default function App() {
  const [equipment,   setEquipment]   = useState([]);
  const [history,     setHistory]     = useState([]);
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [dbError,     setDbError]     = useState(false);
  const [adminPassword, setAdminPassword] = useState(DEFAULT_ADMIN_PASSWORD);
  const [currentUser, setCurrentUser] = useState(null);
  const [view,        setView]        = useState('login');
  const [scanMode,    setScanMode]    = useState(null);
  const [adminFrom,   setAdminFrom]   = useState('login'); // FIX #4
  const [feedbackList, setFeedbackList] = useState([]);
  const [dailyReports, setDailyReports] = useState([]);
  const [reportReads, setReportReads] = useState([]);
  const [requests, setRequests] = useState([]); // oczekujące prośby o przekazanie sprzętu
  const [adminIdentity, setAdminIdentity] = useState(null); // używane tylko przy wejściu przez wspólne hasło (bez konta osobistego)

  // Kim aktualnie "jest" adminem w Panelu Admina — z konta osobistego (currentUser) jeśli
  // wszedł przez "🔧 Panel Admina" po zalogowaniu, albo z wyboru w AdminIdentityPicker jeśli
  // wszedł przez wspólne hasło "🔐 Panel Admina" z ekranu logowania.
  const activeAdminId = currentUser?.id || adminIdentity?.id || null;
  const activeAdminName = currentUser?.name || adminIdentity?.name || null;

  // FIX #1: silent=true skips loading spinner (used for background refresh)
  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) { setLoading(true); setDbError(false); }
    try {
      const [eqRes, usersRes, histRes, fbRes, settingsRes, reportsRes, reqRes] = await Promise.all([
        supabase.from('equipment').select('*'),
        supabase.from('users').select('*'),
        supabase.from('history').select('*').order('id', { ascending:true }),
        supabase.from('feedback').select('*').order('id', { ascending:false }),
        supabase.from('settings').select('*').eq('key', 'admin_password').maybeSingle(),
        supabase.from('daily_reports').select('*').order('report_date', { ascending:false }),
        supabase.from('transfer_requests').select('*').eq('status','pending'),
      ]);
      if (eqRes.error) throw eqRes.error;
      if (usersRes.error) throw usersRes.error;
      if (histRes.error) throw histRes.error;
      setEquipment(eqRes.data||[]);
      setUsers(usersRes.data||[]);
      setHistory((histRes.data||[]).map(h => ({ dbId:h.id, mode:h.mode, userId:h.user_id, items:h.items, time:h.time })));
      setFeedbackList(fbRes.data||[]);
      // Tabela "settings" jest opcjonalna — jeśli nie istnieje (lub jest pusta), zostaje domyślne hasło z kodu.
      if (settingsRes && !settingsRes.error && settingsRes.data && settingsRes.data.value) {
        setAdminPassword(settingsRes.data.value);
      }
      // Tabela "daily_reports" jest opcjonalna (patrz utworz_tabele_raporty_dzienne.sql) — jeśli
      // jeszcze nie istnieje, zakładka "Raport dzienny" po prostu pokaże pustą listę.
      // Tabela "transfer_requests" (prośby o przekazanie) — jeśli jeszcze jej nie ma, lista zostaje pusta.
      if (reqRes && !reqRes.error) setRequests(reqRes.data||[]);
      if (reportsRes && !reportsRes.error) {
        setDailyReports(reportsRes.data || []);
      }
    } catch(e) { console.error('DB error:', e); if (!silent) setDbError(true); }
    if (!silent) setLoading(false);
  }, []);

  // Lekkie odświeżenie samego sprzętu i próśb o przekazanie — wołane co kilka sekund,
  // bo Realtime bywa zawodny (zwłaszcza w tle na telefonie), a nieaktualny stan = błędne operacje.
  const refreshLive = useCallback(async () => {
    try {
      const [eq, rq] = await Promise.all([
        supabase.from('equipment').select('*'),
        supabase.from('transfer_requests').select('*').eq('status','pending'),
      ]);
      if (eq && !eq.error && eq.data) setEquipment(eq.data);
      if (rq && !rq.error) setRequests(rq.data||[]);
    } catch(e) { /* brak sieci — spróbujemy za chwilę */ }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    if (!currentUser) return;
    const t = setInterval(() => { if (document.visibilityState==='visible') refreshLive(); }, 8000);
    return () => clearInterval(t);
  }, [currentUser, refreshLive]);

  // Wczytaj zapamiętaną tożsamość administratora (dla wejścia przez wspólne hasło) z tego
  // urządzenia — tylko jeśli nadal jest to aktywne konto z uprawnieniami admina.
  useEffect(() => {
    try {
      const savedId = localStorage.getItem(ADMIN_IDENTITY_STORAGE_KEY);
      if (savedId && !adminIdentity) {
        const found = users.find(u => u.id === savedId && u.is_admin);
        if (found) setAdminIdentity(found);
      }
    } catch(e) { /* localStorage niedostępny (np. tryb prywatny) — pomijamy */ }
  }, [users]); // eslint-disable-line react-hooks/exhaustive-deps

  // Które raporty ten administrator już widział — wczytujemy przy zmianie tożsamości.
  useEffect(() => {
    if (!activeAdminId) { setReportReads([]); return; }
    supabase.from('daily_report_reads').select('report_id').eq('admin_id', activeAdminId).then(({ data, error }) => {
      if (!error) setReportReads((data||[]).map(r => r.report_id));
    });
  }, [activeAdminId]);

  useEffect(() => {
    const channel = supabase.channel('studio-changes')
      .on('postgres_changes', { event:'*', schema:'public', table:'equipment' }, (payload) => {
        if (payload.eventType==='UPDATE') setEquipment(prev => prev.map(e => e.id===payload.new.id ? payload.new : e));
        else if (payload.eventType==='INSERT') setEquipment(prev => prev.find(e=>e.id===payload.new.id) ? prev : [...prev, payload.new]);
        else if (payload.eventType==='DELETE') setEquipment(prev => prev.filter(e => e.id!==payload.old.id));
      })
      .on('postgres_changes', { event:'*', schema:'public', table:'users' }, (payload) => {
        if (payload.eventType==='UPDATE') setUsers(prev => prev.map(u => u.id===payload.new.id ? payload.new : u));
        else if (payload.eventType==='INSERT') setUsers(prev => prev.find(u=>u.id===payload.new.id) ? prev : [...prev, payload.new]);
        else if (payload.eventType==='DELETE') setUsers(prev => prev.filter(u => u.id!==payload.old.id));
      })
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'history' }, (payload) => {
        const h = payload.new;
        setHistory(prev => { if (prev.find(x=>x.dbId===h.id)) return prev; return [...prev, { dbId:h.id, mode:h.mode, userId:h.user_id, items:h.items, time:h.time }]; });
      })
      .on('postgres_changes', { event:'*', schema:'public', table:'transfer_requests' }, (payload) => {
        if (payload.eventType==='DELETE') { setRequests(prev => prev.filter(r => r.id!==payload.old.id)); return; }
        const r = payload.new;
        if (r.status==='pending') setRequests(prev => prev.find(x=>x.id===r.id) ? prev.map(x=>x.id===r.id?r:x) : [...prev, r]);
        else setRequests(prev => prev.filter(x => x.id!==r.id));
      })
      .on('postgres_changes', { event:'INSERT', schema:'public', table:'daily_reports' }, (payload) => {
        setDailyReports(prev => prev.find(r=>r.id===payload.new.id) ? prev : [payload.new, ...prev]);
      })
      .on('postgres_changes', { event:'UPDATE', schema:'public', table:'daily_reports' }, (payload) => {
        setDailyReports(prev => prev.map(r => r.id===payload.new.id ? payload.new : r));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  // FIX #1: silent refresh on visibility change — no spinner
  useEffect(() => {
    const handleVisibility = () => { if (document.visibilityState==='visible') fetchAll(true); };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [fetchAll]);

  // FIX #2: move equipment to warehouse when deleting user
  const handleSaveUsers = async (newUsers) => {
    const added   = newUsers.filter(u => !users.find(o=>o.id===u.id));
    const deleted = users.filter(u => !newUsers.find(n=>n.id===u.id));
    setUsers(newUsers);
    if (added.length) await supabase.from('users').insert(added);
    if (deleted.length) {
      for (const u of deleted) {
        setEquipment(prev => prev.map(e =>
          (e.location===u.id || e.assigned_to===u.id) ? {...e, location:'warehouse', assigned_to:null} : e
        ));
        await supabase.from('equipment').update({ location:'warehouse', assigned_to:null }).eq('location', u.id);
        await supabase.from('equipment').update({ assigned_to:null }).eq('assigned_to', u.id);
        await supabase.from('users').delete().eq('id', u.id);
      }
    }
  };

  const handleUpdateUser = async (updatedUser) => {
    setUsers(prev => prev.map(u => u.id===updatedUser.id ? updatedUser : u));
    await supabase.from('users').update({ name:updatedUser.name, role:updatedUser.role, initials:updatedUser.initials, color:updatedUser.color, login:updatedUser.login, password:updatedUser.password, is_admin:updatedUser.is_admin }).eq('id', updatedUser.id);
  };

  const handleSaveEquipment = async (newEquipment) => {
    const added   = newEquipment.filter(e => !equipment.find(o=>o.id===e.id));
    const deleted = equipment.filter(e => !newEquipment.find(n=>n.id===e.id));
    setEquipment(newEquipment);
    if (added.length) await supabase.from('equipment').insert(added);
    if (deleted.length) await Promise.all(deleted.map(e => supabase.from('equipment').delete().eq('id', e.id)));
  };

  const handleUpdateEquipment = async (updatedItem) => {
    setEquipment(prev => prev.map(e => e.id===updatedItem.id ? updatedItem : e));
    await supabase.from('equipment').update({ name:updatedItem.name, cat:updatedItem.cat }).eq('id', updatedItem.id);
  };

  const handleAssign = async (itemId, userId) => {
    const newLocation = userId || 'warehouse';
    setEquipment(prev => prev.map(e => e.id===itemId ? { ...e, assigned_to:userId||null, location:newLocation } : e));
    await supabase.from('equipment').update({ assigned_to:userId||null, location:newLocation }).eq('id', itemId);
  };

  // Przenosi sprzęt TYLKO jeśli w bazie nadal jest tam, skąd go zabieramy (i nie jest przypisany na stałe).
  // Chroni przed nadpisaniem cudzej zmiany przez nieaktualny ekran. Zwraca elementy faktycznie przeniesione.
  const moveItems = async (items, fromLoc, toLoc) => {
    const results = await Promise.all(items.map(item =>
      supabase.from('equipment').update({ location:toLoc }).eq('id', item.id).eq('location', fromLoc).is('assigned_to', null).select('id')
    ));
    const moved = items.filter((item, i) => !results[i].error && results[i].data && results[i].data.length>0);
    if (moved.length) setEquipment(prev => prev.map(e => moved.find(m=>m.id===e.id) ? { ...e, location:toLoc } : e));
    return moved;
  };

  const handleConfirm = async ({ mode, cart }) => {
    const fromLoc = mode==='checkout' ? 'warehouse' : currentUser.id;
    const newLocation = mode==='checkout' ? currentUser.id : 'warehouse';
    const moved = await moveItems(cart, fromLoc, newLocation);
    if (moved.length) {
      await supabase.from('history').insert({ mode, user_id:currentUser.id, items:moved.map(c=>({id:c.id,code:c.code,name:c.name,cat:c.cat})), time:now() });
    }
    if (moved.length < cart.length) {
      await refreshLive();
      const failed = cart.filter(c => !moved.find(m=>m.id===c.id));
      alert(`Nie udało się ${mode==='checkout'?'pobrać':'zwrócić'}: ${failed.map(f=>f.name).join(', ')}.\nStan tego sprzętu zmienił się w międzyczasie — sprawdź w katalogu, gdzie teraz jest.`);
    }
  };

  const logTransfer = (fromUserId, toUserId, moved) =>
    supabase.from('history').insert({ mode:'transfer', user_id:fromUserId, items:moved.map(c=>({id:c.id,code:c.code,name:c.name,cat:c.cat,to:toUserId})), time:now() });

  // Przekazanie przez kod QR (odbiorca zeskanował kod nadawcy i potwierdził).
  const handleTransfer = async ({ fromUserId, toUserId, items }) => {
    const moved = await moveItems(items, fromUserId, toUserId);
    if (moved.length) await logTransfer(fromUserId, toUserId, moved);
    await refreshLive();
    return { moved:moved.length, total:items.length };
  };

  // Prośba o przekazanie do wybranej osoby — sprzęt zostaje u nadawcy do czasu potwierdzenia.
  const handleRequestTransfer = async ({ fromUserId, toUserId, items }) => {
    const { data, error } = await supabase.from('transfer_requests')
      .insert({ from_user:fromUserId, to_user:toUserId, item_ids:items.map(i=>i.id), status:'pending' }).select().single();
    if (error || !data) return false;
    setRequests(prev => [...prev.filter(r=>r.id!==data.id), data]);
    return true;
  };

  const handleCancelRequest = async (req) => {
    await supabase.from('transfer_requests').update({ status:'cancelled' }).eq('id', req.id).eq('status','pending');
    setRequests(prev => prev.filter(r => r.id!==req.id));
  };

  const handleDeclineRequest = async (req) => {
    await supabase.from('transfer_requests').update({ status:'rejected' }).eq('id', req.id).eq('status','pending');
    setRequests(prev => prev.filter(r => r.id!==req.id));
  };

  const handleAcceptRequest = async (req) => {
    // Najpierw "zajmujemy" prośbę (tylko jeśli nadal oczekuje) — dzięki temu nie da się jej przyjąć dwa razy.
    const { data: claimed, error } = await supabase.from('transfer_requests').update({ status:'accepted' }).eq('id', req.id).eq('status','pending').select('id');
    setRequests(prev => prev.filter(r => r.id!==req.id));
    if (error || !claimed || claimed.length===0) return { gone:true, moved:0, total:0 };
    const ids = Array.isArray(req.item_ids) ? req.item_ids : [];
    const items = equipment.filter(e => ids.includes(e.id));
    const moved = await moveItems(items, req.from_user, req.to_user);
    if (moved.length) await logTransfer(req.from_user, req.to_user, moved);
    await refreshLive();
    return { moved:moved.length, total:items.length };
  };

  const handleSubmitFeedback = async ({ userId, userName, category, description }) => {
    const { data } = await supabase.from('feedback').insert({ user_id:userId, user_name:userName, category, description, status:'new' }).select().single();
    if (data) setFeedbackList(prev => [data, ...prev]);
  };

  const handleMarkDone = async (feedbackId) => {
    await supabase.from('feedback').update({ status:'done' }).eq('id', feedbackId);
    setFeedbackList(prev => prev.map(f => f.id===feedbackId ? {...f, status:'done'} : f));
  };

  const handleChangeAdminPassword = async (newPassword) => {
    await supabase.from('settings').upsert({ key:'admin_password', value:newPassword }, { onConflict:'key' });
    setAdminPassword(newPassword);
  };

  // Oznacz raport dzienny jako przeczytany przez aktualnie zalogowanego (w panelu) admina.
  const handleMarkReportRead = async (reportId) => {
    if (!activeAdminId || reportReads.includes(reportId)) return;
    setReportReads(prev => [...prev, reportId]);
    await supabase.from('daily_report_reads').upsert({ report_id:reportId, admin_id:activeAdminId }, { onConflict:'report_id,admin_id' });
  };

  const handleSwitchAdminIdentity = () => {
    setAdminIdentity(null);
    try { localStorage.removeItem(ADMIN_IDENTITY_STORAGE_KEY); } catch(e) {}
    setView('admin-identity');
  };

  const handleReset = async () => {
    if (!confirm('Czy na pewno zresetować WSZYSTKIE dane?')) return;
    await Promise.all([supabase.from('history').delete().neq('id',0), supabase.from('equipment').delete().neq('id',''), supabase.from('users').delete().neq('id','')]);
    setEquipment([]); setHistory([]); setUsers([]);
  };

  const handleLoginWithCredentials = async (login, password) => {
    const user = users.find(u => u.login===login && u.password===password);
    if (user) { setCurrentUser(user); setView('home'); return true; }
    return false;
  };

  const handleLogin  = (user) => { setCurrentUser(user); setView('home'); };
  const handleLogout = () => { setCurrentUser(null); setView('login'); };

  // FIX #4: track where admin was opened from
  const handleAction = (action) => {
    if (action==='checkout'||action==='return') { setScanMode(action); setView('scan'); }
    else if (action==='admin') { setAdminFrom('home'); setView('admin'); }
    else if (action==='feedback') setView('feedback');
    else setView(action);
  };

  if (loading) return (
    <div style={{ background:'#0A0A0A', minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16 }}>
      <style>{STYLES}</style>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ fontSize:48 }}>📷</div>
      <div style={{ color:'#fff', fontWeight:700, fontSize:20 }}>Studio Inventory</div>
      <div style={{ color:'#666', fontSize:14 }}>Łączenie z bazą danych...</div>
      <div style={{ width:36, height:36, border:'3px solid #333', borderTopColor:'#FBB724', borderRadius:18, animation:'spin 1s linear infinite' }} />
    </div>
  );

  if (dbError) return (
    <div style={{ background:'#0A0A0A', minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:24 }}>
      <style>{STYLES}</style>
      <div style={{ fontSize:48 }}>⚠️</div>
      <div style={{ color:'#fff', fontWeight:700, fontSize:20 }}>Błąd połączenia</div>
      <div style={{ color:'#888', fontSize:14, textAlign:'center' }}>Sprawdź połączenie z internetem.</div>
      <button className="btn-primary" onClick={()=>fetchAll()} style={{ maxWidth:240 }}>🔄 Spróbuj ponownie</button>
    </div>
  );

  return (
    <div style={{ background:'#0A0A0A', minHeight:'100vh', color:'#fff', fontFamily:'Barlow,sans-serif' }}>
      <style>{STYLES}</style>
      {view==='login' && <LoginView onLoginWithCredentials={handleLoginWithCredentials} onAdmin={()=>setView('admin-login')} />}
      {view==='admin-login' && <AdminLoginView adminPassword={adminPassword} onLogin={()=>{ setAdminFrom('login'); setView(adminIdentity ? 'admin' : 'admin-identity'); }} onBack={()=>setView('login')} />}
      {view==='admin-identity' && <AdminIdentityPicker admins={users.filter(u=>u.is_admin)} onPick={(u)=>{ setAdminIdentity(u); try{localStorage.setItem(ADMIN_IDENTITY_STORAGE_KEY,u.id);}catch(e){} setView('admin'); }} onSkip={()=>setView('admin')} onBack={()=>setView('admin-login')} />}
      {view==='admin' && <AdminView users={users} equipment={equipment} feedbackList={feedbackList} adminPassword={adminPassword} dailyReports={dailyReports} reportReads={reportReads} activeAdminId={activeAdminId} activeAdminName={activeAdminName} showSwitchIdentity={!currentUser} onSaveUsers={handleSaveUsers} onSaveEquipment={handleSaveEquipment} onAssign={handleAssign} onUpdateUser={handleUpdateUser} onUpdateEquipment={handleUpdateEquipment} onMarkDone={handleMarkDone} onChangeAdminPassword={handleChangeAdminPassword} onMarkReportRead={handleMarkReportRead} onSwitchIdentity={handleSwitchAdminIdentity} onBack={()=>setView(adminFrom)} />}
      {view==='home' && currentUser && <HomeView user={currentUser} equipment={equipment} history={history} onAction={handleAction} onLogout={handleLogout} onAssign={handleAssign} incoming={requests.filter(r => r.to_user===currentUser.id && isFreshRequest(r)).map(r => ({ fromName:users.find(u=>u.id===r.from_user)?.name||'?', count:(Array.isArray(r.item_ids)?r.item_ids.length:0) }))} />}
      {view==='scan' && currentUser && <ScanView user={currentUser} equipment={equipment} users={users} mode={scanMode} onConfirm={handleConfirm} onBack={()=>setView('home')} />}
      {view==='catalog' && <CatalogView equipment={equipment} users={users} onBack={()=>setView('home')} />}
      {view==='history' && <HistoryView history={history} users={users} onBack={()=>setView('home')} />}
      {view==='transfer' && currentUser && <TransferView user={currentUser} users={users} equipment={equipment} requests={requests} onBack={()=>setView('home')} onRequest={handleRequestTransfer} onCancelRequest={handleCancelRequest} onRefresh={refreshLive} />}
      {view==='receive' && currentUser && <ReceiveView user={currentUser} users={users} equipment={equipment} requests={requests} onBack={()=>setView('home')} onTransfer={handleTransfer} onAccept={handleAcceptRequest} onDecline={handleDeclineRequest} onRefresh={refreshLive} />}
      {view==='feedback' && currentUser && <FeedbackView user={currentUser} onBack={()=>setView('home')} onSubmit={handleSubmitFeedback} />}
    </div>
  );
}
