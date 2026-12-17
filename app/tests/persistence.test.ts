import {test,expect} from 'bun:test';
import {capture,validateSnapshot,deriveKey,encrypt,decrypt,KEYS} from '../src/services/persistence';
const old = new Map<string,string>();
Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>old.get(k)??null},configurable:true});
test('capture preserves all seven existing keys and excludes unrelated data',()=>{
 for(const k of KEYS) old.set(k,k.endsWith('settings')?'{"language":"fa","companyName":"Test"}':'[]');
 old.set('unrelated','secret');const s=capture();expect(Object.keys(s.data).sort()).toEqual([...KEYS].sort());expect(s.data.hesabdar_settings).toBe(old.get('hesabdar_settings'));expect(validateSnapshot(s)).toEqual(s);
});
test('reject unsupported format and invalid data',()=>{
 expect(()=>validateSnapshot({version:2,data:{}})).toThrow();
 expect(()=>validateSnapshot({version:1,savedAt:'x',data:{unrelated:'[]'}})).toThrow();
 expect(()=>validateSnapshot({version:1,savedAt:'x',data:{hesabdar_journal:'{}'}})).toThrow();
});
test('AES-GCM authenticated backup roundtrip and wrong password rejection',async()=>{
 const password='test-only-long-password';const salt=crypto.getRandomValues(new Uint8Array(16));const key=await deriveKey(password,salt);const s=capture();const ciphertext=await encrypt(s,key,Array.from(salt));
 expect(ciphertext.includes('companyName')).toBe(false);expect(await decrypt(ciphertext,password)).toEqual(s);await expect(decrypt(ciphertext,'not-the-password')).rejects.toThrow();
 const changed=JSON.parse(ciphertext);changed.cipher[0]^=1;await expect(decrypt(JSON.stringify(changed),password)).rejects.toThrow();
});
