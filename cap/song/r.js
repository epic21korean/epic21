/* 유튜브 스튜디오 「언어」 화면에서 이미 있는 자막을 새 VTT로 바꾼다 (내장 브라우저, 숨은 탭에서도 동작).
   쓰는 법: studio.youtube.com/video/<ID>/translations 를 열고 이 코드를 실행 →
   RUN('ID', ['네팔어',…] | null(전부), 제한시간ms) 를 결과 rest 가 빌 때까지 되풀이.
   자막 파일: https://epic21korean.github.io/epic21/cap/song/<ID>/<언어>.vtt (임시, 끝나면 지움) */
(()=>{ if(window.RUN) return;
const LG={'네팔어':'ne','러시아어':'ru','몽골어':'mn','버마어':'my','베트남어':'vi','벵골어':'bn','스페인어':'es','싱할라어':'si','아랍어':'ar','영어':'en','우르두어':'ur','우즈베크어':'uz','인도네시아어':'id','일본어':'ja','중국어(중국)':'zh-CN','크메르어':'km','태국어':'th','포르투갈어':'pt','프랑스어':'fr','필리핀어':'fil','한국어':'ko'};
window.LG=LG;
window.W=ms=>new Promise(r=>setTimeout(r,ms));
window.wt=async(f,ms=10000)=>{const t=Date.now();while(Date.now()-t<ms){const v=f();if(v)return v;await W(100)}return null};
window.V=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length);
window.item=t=>V('tp-yt-paper-item').find(e=>e.innerText.trim().startsWith(t));
window.clk=el=>{el=el.querySelector?.('button')||el;const r=el.getBoundingClientRect();for(const t of ['pointerdown','mousedown','pointerup','mouseup','click'])el.dispatchEvent(new (t[0]=='p'?PointerEvent:MouseEvent)(t,{bubbles:true,composed:true,clientX:r.x+5,clientY:r.y+5}))};
if(!window.raf0){window.raf0=1;window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16);window.cancelAnimationFrame=clearTimeout}
if(!window.io0){window.io0=1;window.IntersectionObserver=class{constructor(cb,o){this.cb=cb;this.root=o?.root||null;this.rootMargin='0px';this.thresholds=[0];this.s=new Set()}observe(t){this.s.add(t);setTimeout(()=>{if(!this.s.has(t))return;const r=t.getBoundingClientRect();this.cb([{target:t,isIntersecting:true,intersectionRatio:1,boundingClientRect:r,intersectionRect:r,rootBounds:r,time:performance.now()}],this)},20)}unobserve(t){this.s.delete(t)}disconnect(){this.s.clear()}takeRecords(){return[]}}}
window.FI=null;if(!window.fc0){window.fc0=1;const oc=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file'){window.FI=this;return}return oc.apply(this,arguments)}}
clearInterval(window.fint);const seen=new WeakSet();
window.fint=setInterval(()=>{for(const a of document.getAnimations()){if(seen.has(a))continue;const el=a.effect?.target,inf=a.effect?.getTiming?.().iterations===Infinity;if(inf)continue;seen.add(a);try{a.finish()}catch(e){}
 if(a.animationName)el?.dispatchEvent(new AnimationEvent('animationend',{bubbles:true,composed:true,animationName:a.animationName}));
 else if(a.transitionProperty)el?.dispatchEvent(new TransitionEvent('transitionend',{bubbles:true,composed:true,propertyName:a.transitionProperty}));
 else a.dispatchEvent(new AnimationPlaybackEvent('finish',{currentTime:a.currentTime}))}},80);
const n=s=>s.replace(/\s+/g,'');
const txt=()=>n([...document.querySelectorAll('ytve-captions-editor-modal textarea')].map(t=>t.value).join(''));
const body=v=>n(v.replace(/^WEBVTT.*?\n\n/s,'').split(/\n\n+/).map(b=>b.split('\n').filter(l=>!l.includes('-->')).join('\n')).join(''));
const nc=()=>[...document.querySelectorAll('ytve-captions-editor-modal textarea')].length;
window.one=async(id,ln)=>{const c=LG[ln],T=Date.now(),fail=m=>({ln,ok:false,m});
 const r=await fetch(`https://epic21korean.github.io/epic21/cap/song/${id}/${c}.vtt`);if(!r.ok)return fail('파일');const vt=await r.text(),want=body(vt);
 if(V('#publish-button').length)return fail('편집기 열려 있음');
 if(ln==='한국어'){const b=V('ytcp-button').find(e=>e.innerText.trim()==='자막 수정');if(!b)return fail('자막 수정 단추');clk(b)}
 else{const b=[...document.querySelectorAll('.language-display-name')].find(b=>b.innerText.trim()===ln);if(!b)return fail('언어 줄');b.click();
  const m=await wt(()=>V('#language-details-more-options-button-subtitles')[0]);if(!m)return fail('더보기');await W(300);m.click();
  const e=await wt(()=>item('수정'),4000);if(!e)return fail('수정');await W(150);clk(e)}
 if(!await wt(()=>V('#more-actions-menu')[0]&&txt().length>40,15000))return fail('편집기');
 await W(500);const old=txt(),k=Math.min(200,old.length);if(old.slice(0,k)!==want.slice(0,k))return fail('글이 다름 '+old.slice(0,40)+' / '+want.slice(0,40));
 V('#more-actions-menu')[0].click();const u=await wt(()=>item('파일 업로드'),4000);if(!u)return fail('업로드 메뉴');await W(150);window.FI=null;clk(u);
 const go=await wt(()=>V('ytcp-button').find(e=>e.innerText.trim()==='계속'),5000);if(!go)return fail('계속');await W(200);clk(go);
 if(!await wt(()=>window.FI,5000))return fail('파일칸');
 const mk=document.querySelector('ytve-captions-editor-modal textarea');if(mk)mk.dataset.old='1';
 const dt=new DataTransfer();dt.items.add(new File([vt],c+'.vtt',{type:'text/vtt'}));FI.files=dt.files;FI.dispatchEvent(new Event('change',{bubbles:true}));
 await W(1800);await wt(()=>txt().length>40,6000);const now=txt(),k2=Math.min(200,now.length);if(now.slice(0,k2)!==want.slice(0,k2)||k2<30)return fail('올린 뒤 글이 다름');
 const p=await wt(()=>V('#publish-button').find(b=>b.getAttribute('aria-disabled')!=='true'),6000);if(!p)return fail('게시');clk(p);
 if(!await wt(()=>!V('#publish-button').length,20000))return fail('게시 뒤 안 닫힘');
 await wt(()=>!V('#language-details-more-options-button-subtitles').length,2500);const x=V('ytcp-icon-button[aria-label="취소"]')[0];if(x)clk(x);
 await wt(()=>!V('#language-details-more-options-button-subtitles').length,4000);await W(300);return{ln,ok:true,s:((Date.now()-T)/1000).toFixed(1)}};
window.RUN=async(id,list,ms=40000)=>{if(!location.pathname.includes(id))return'다른 영상 화면';const K='cap_'+id,d=JSON.parse(sessionStorage[K]||'[]'),T=Date.now(),out=[];
 for(const ln of(list||Object.keys(LG))){if(d.includes(ln))continue;if(Date.now()-T>ms-12000)break;const r=await one(id,ln);out.push(r.ok?ln+' '+r.s:r);if(!r.ok)break;d.push(ln);sessionStorage[K]=JSON.stringify(d)}
 return{out,done:d.length,rest:(list||Object.keys(LG)).filter(l=>!d.includes(l)).length}};
})();
