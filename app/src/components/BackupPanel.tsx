import React,{useEffect,useState} from 'react';
import {getStatus,persistNow,chooseFolder,reconnect,requestDurability,downloadEncrypted,decrypt,restoreSnapshot} from '../services/persistence';
export function BackupPanel(){
 const [s,setS]=useState(getStatus);const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [msg,setMsg]=useState('');
 useEffect(()=>{const update=()=>setS(getStatus());window.addEventListener('phi-storage',update);return()=>window.removeEventListener('phi-storage',update)},[]);
 const run=async(fn:()=>Promise<unknown>)=>{setBusy(true);setMsg('');try{await fn();setS(getStatus())}catch(e){setMsg(String(e))}finally{setBusy(false)}};
 return <div className="card-metabank p-4 space-y-3 text-xs">
 <div className="font-bold">ذخیره و پشتیبان‌گیری مستقل</div>
 <div>{s.local}{s.savedAt?' · '+new Date(s.savedAt).toLocaleString('fa-IR'):''}</div>
 <div>{s.external}{s.folder?' · '+s.folder:''}{s.externalSavedAt?' · '+new Date(s.externalSavedAt).toLocaleString('fa-IR'):''}</div>
 <p className="text-slate-500">ذخیره خودکار روی این دستگاه؛ پشتیبان پوشه‌ای پس از انتخاب پوشه و مجوز مرورگر. این نسخه حساب ابری یا همگام‌سازی چنددستگاهی ندارد.</p>
 <button disabled={busy} className="border rounded-lg px-3 py-2" onClick={()=>run(async()=>{const ok=await requestDurability();await persistNow(true);setMsg(ok?'مرورگر ذخیره پایدار را تأیید کرد.':'ذخیره انجام شد؛ مرورگر تضمین ماندگاری نداد.')})}>ذخیره فوری و درخواست حافظه پایدار</button>
 <input className="w-full border rounded-lg p-2" autoComplete="new-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="رمز پشتیبان (حداقل ۱۲ کاراکتر)"/>
 <div className="flex flex-wrap gap-2">
 <button disabled={busy} className="border rounded-lg px-3 py-2" onClick={()=>run(()=>chooseFolder(password))}>انتخاب پوشهٔ پشتیبان</button>
 {s.folder&&<button disabled={busy} className="border rounded-lg px-3 py-2" onClick={()=>run(reconnect)}>تمدید مجوز پوشه</button>}
 <button disabled={busy} className="border rounded-lg px-3 py-2" onClick={()=>run(()=>downloadEncrypted(password))}>دانلود پشتیبان رمزگذاری‌شده</button>
 <label className="border rounded-lg px-3 py-2 cursor-pointer">بازیابی پشتیبان رمزگذاری‌شده<input type="file" hidden accept=".json" disabled={busy} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file&&confirm('داده‌های فایل جایگزین داده‌های هم‌نام فعلی شوند؟ نسخه قبل از بازیابی نگهداری می‌شود.'))void run(async()=>{const restored=await decrypt(await file.text(),password);await restoreSnapshot(restored);location.reload()})}}/></label>
 </div>
 <p className="text-slate-500">رمز را جدا نگه دارید. در مرورگرهای بدون انتخاب پوشه، دانلود رمزگذاری‌شده در دسترس است. روی پوشه همگام‌شونده شخصی نیز می‌توان پشتیبان گرفت.</p>
 {(s.error||msg)&&<p role="alert" className="text-red-700">{msg||s.error}</p>}
 </div>
}
