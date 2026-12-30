/* 자막이 없는 영상에 21개 언어 자막을 새로 넣는다 (유튜브 스튜디오 「언어」 화면, 내장 브라우저에 붙여 넣기). 설명은 studio_caption_add.md
   DIR='폴더'; QU([['영상ID',A]]) → 약 45초마다 s2(). 자막 파일: epic21 저장소 cap/<DIR>/<영상ID>/<언어>.vtt */
(()=>{
window.MAIN=window.MAIN||'ko';   // 영상에서 말하는 언어(「동영상 언어」). 영어로 말하는 영상은 붙여 넣기 전에 MAIN='en' (2026-12-30)
window.NM={ko:['한국어(제목 및 설명 언어)','한국어'],ne:['네팔어'],ru:['러시아어'],mn:['몽골어'],my:['버마어'],vi:['베트남어'],bn:['벵골어'],es:['스페인어'],si:['싱할라어'],ar:['아랍어'],en:['영어'],ur:['우르두어'],uz:['우즈베크어'],id:['인도네시아어'],ja:['일본어'],'zh-Hans':['중국어(간체)','중국어(중국)'],km:['크메르어'],fil:['타갈로그어','필리핀어'],th:['태국어'],pt:['포르투갈어'],fr:['프랑스어']};
window.A=Object.keys(NM);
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
window.rowOf=c=>[...document.querySelectorAll('.language-display-name')].find(b=>NM[c].includes(b.innerText.trim()));
window.getv=async(id,c)=>{const r=await fetch(`https://epic21korean.github.io/epic21/cap/${DIR}/${id}/${c}.vtt`,{cache:'reload'});if(!r.ok)throw Error('파일'+r.status);return r.text()};
window.sendf=async(vt,want,fail)=>{const go=await wt(()=>V('ytcp-button').find(e=>e.innerText.trim()==='계속'),6000);if(!go)return fail('계속');await W(250);clk(go);if(!await wt(()=>FI,6000))return fail('파일칸');const dt=new DataTransfer();dt.items.add(new File([vt],'a.vtt',{type:'text/vtt'}));FI.files=dt.files;FI.dispatchEvent(new Event('change',{bubbles:true}));await W(1800);
 await wt(()=>txt().slice(0,60)===want.slice(0,60),12000);const now=txt(),k=Math.min(150,now.length);if(k<9||now.slice(0,k)!==want.slice(0,k))return fail('올린 뒤 글이 다름 '+now.slice(0,30));const p=await wt(()=>V('#publish-button').find(b=>b.getAttribute('aria-disabled')!=='true'),8000);if(!p)return fail('게시');clk(p);if(!await wt(()=>!V('#publish-button').length,25000))return fail('게시 뒤 안 닫힘');await W(700);const x=V('ytcp-icon-button[aria-label="취소"]')[0];if(x)clk(x);await W(700);return 1};
window.add=async(id,c)=>{const fail=m=>c+'!'+m;if(!location.pathname.includes(id))return fail('다른 영상');if(V('#publish-button').length||V('#more-actions-menu').length)return fail('편집기가 열려 있음');const vt=await getv(id,c),want=body(vt);
 if(c===MAIN){const b=V('#m2-editor-button')[0]||V('ytcp-button').find(e=>/자막 수정|수동 업로드/.test(e.innerText));if(!b)return fail('자막 수정');clk(b)}
 else{const b=rowOf(c);if(!b)return fail('줄');b.click();const a=await wt(()=>V('#language-details-text-button-subtitles')[0],6000);if(!a||a.innerText.trim()!=='추가')return fail('추가 '+(a?.innerText||''));await W(500);clk(a)}
 const w=await wt(()=>V('#choose-upload-file').length?1:(V('#more-actions-menu').length&&txt().length>1?2:0),18000);if(!w)return fail('편집기');await W(600);FI=null;
 if(w===2){V('#more-actions-menu')[0].click();const u=await wt(()=>item('파일 업로드'),5000);if(!u)return fail('업로드 메뉴');await W(200);clk(u)}else clk(V('#choose-upload-file')[0]);
 const r=await sendf(vt,want,fail);return r===1?c:r};
window.rec=async()=>{const L=[];for(let i=0;i<8;i++){const ds=V('ytcp-button').find(e=>/변경사항 삭제|저장 안함|^삭제$|나가기/.test(e.innerText.trim())),c=V('ytcp-button').find(e=>e.innerText.trim()==='취소');
 if(ds){clk(ds);L.push('버림')}else if(c){clk(c);L.push('취소')}else if(V('#publish-button').length){const x=V('ytve-captions-editor-modal #close-button')[0];if(x){clk(x);L.push('닫기')}}else{const y=V('ytcp-icon-button[aria-label="취소"]')[0];if(y){clk(y);L.push('언어창')}else break}await W(1200)}return L};
window.GOTO=async id=>{if(!location.pathname.includes(id)){history.pushState({},'',`/video/${id}/translations`);dispatchEvent(new PopStateEvent('popstate',{state:{}}));await W(7000)}};
window.RS={};window.QS='';
/* 실패하면 9초 기다렸다가 닫는다: 편집기가 늦게 열려 다음 언어 파일이 잘못 들어가는 일을 막음 */
window.QU=async J=>{for(const[id,cs]of J){QS=id;await rec();await GOTO(id);RS[id]=[];let left=[...cs];for(let t=0;t<3&&left.length;t++)for(const c of [...left]){const r=await add(id,c).catch(e=>c+'!'+e);RS[id].push(r);if(r===c)left=left.filter(x=>x!==c);else{await W(9000);await rec();await W(1500)}}RS[id].push('남음 '+left)}QS='끝'};
window.s2=()=>QS+' '+Object.entries(RS).map(([k,v])=>k.slice(0,4)+v.filter(x=>A.includes(x)).length+' '+v.filter(x=>/!|남음 ./.test(x)).join()).join(' / ');
})();
