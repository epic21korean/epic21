/* 엔딩 화면 자동 수정 (2026-12-26, 43편에서 씀)
   스튜디오 어느 영상이든 /video/<ID>/edit 를 연 탭에 이 글 전체를 붙여 실행 → ALLQ([...일감]) → Q2 가 '끝'이 될 때까지 R2 를 본다.
   일감: {id, D:영상 길이(초), s:시작(초), next:추천 영상 ID(없으면 0 → 설정 그대로), V:[왼쪽,위] 동영상 상자, C:[왼쪽,위] 구독 상자} — 자리는 화면 비율.
   상자 크기: 동영상 .323×.323, 구독 .154×.274. 놓을 수 있는 곳 x .02~.977, y .126~.848. 상자끼리 겹치거나 붙으면 저장이 안 된다.
   ★ 이미 「특정 동영상」인 영상은 next:0. 창을 숨긴 채 내버려 두면 멈추므로 20~30초마다 화면을 찍으며 볼 것(한 편 약 45초).
   확인: www.youtube.com 탭에서 PR(id) → 공개된 시작·자리·추천 영상 (저장 뒤 1분쯤 걸려 바뀐다).
   ★ 창이 숨겨져 있으면 화면을 그리지 않아 편집기가 비어 있다 → 아래 ResizeObserver·IntersectionObserver·rAF 대체가 꼭 먼저.
   ★ 「특정 동영상」 고르기 창은 닫혀도 투명하게 남아 끌기를 막는다 → hideP().
   ★ 「저장」 단추는 두 개(뒤쪽 화면 것 포함) → 마지막 것. 사용자 화면을 바꾸므로 한 편 해 보고 PR로 확인한 뒤 나머지를 돌릴 것. */
var W=ms=>new Promise(r=>setTimeout(r,ms));
var wt=async(f,ms=10000)=>{const t=Date.now();while(Date.now()-t<ms){const v=f();if(v)return v;await W(120)}return null};
var vis=e=>e.getClientRects().length>0;
var deep=(s,r=document,o=[])=>{for(const e of r.querySelectorAll('*')){if(e.matches(s))o.push(e);if(e.shadowRoot)deep(s,e.shadowRoot,o)}return o};
if(!window.RO0){
 window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),16);
 setInterval(()=>document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}}),80);
 window.RO0=ResizeObserver;const all=new Set(),al=new Set();
 window.ResizeObserver=class{constructor(cb){this.cb=cb;this.m=new Map();all.add(this)}observe(e){this.m.set(e,'')}unobserve(e){this.m.delete(e)}disconnect(){this.m.clear()}};
 setInterval(()=>{for(const o of all){const ch=[];for(const[e,p]of o.m){const r=e.getBoundingClientRect(),k=r.width+'x'+r.height;if(k!==p){o.m.set(e,k);const w=e.clientWidth||r.width,h=e.clientHeight||r.height,z=[{inlineSize:w,blockSize:h}];ch.push({target:e,contentRect:new DOMRect(0,0,w,h),borderBoxSize:z,contentBoxSize:z,devicePixelContentBoxSize:z})}}if(ch.length)try{o.cb(ch,o)}catch(x){}}},80);
 window.IntersectionObserver=class{constructor(cb,o={}){this.cb=cb;this.m=new Map();this.root=o.root||null;this.rootMargin='0px';this.thresholds=[0];al.add(this)}observe(e){this.m.set(e,null)}unobserve(e){this.m.delete(e)}disconnect(){this.m.clear()}takeRecords(){return[]}};
 setInterval(()=>{for(const o of al){const ch=[];for(const[e,p]of o.m){const r=e.getBoundingClientRect(),v=r.width>0&&r.bottom>=0&&r.top<=innerHeight&&r.right>=0&&r.left<=innerWidth;if(v!==p){o.m.set(e,v);ch.push({target:e,isIntersecting:v,intersectionRatio:v?1:0,boundingClientRect:r,intersectionRect:r,rootBounds:null,time:performance.now()})}}if(ch.length)try{o.cb(ch,o)}catch(x){}}},100);
}
var setv=(i,s)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,s);i.dispatchEvent(new Event('input',{bubbles:true,composed:true}));i.dispatchEvent(new Event('change',{bubbles:true,composed:true}))};
var ent=(i,L)=>{for(const k of L)i.dispatchEvent(new KeyboardEvent(k,{key:'Enter',code:'Enter',keyCode:13,bubbles:true,composed:true}))};
var OV=()=>deep('ytve-endscreen-editor-preview-overlay-item').filter(e=>e.getBoundingClientRect().width>10).map(e=>{const r=e.getBoundingClientRect();return{e,t:r.width>100?'V':'C',x:r.x,y:r.y,w:r.width,h:r.height}});
var BOX=()=>deep('ytve-endscreen-editor-preview-overlay')[0].getBoundingClientRect();
var hideP=()=>deep('ytcp-video-pick-dialog tp-yt-paper-dialog').forEach(d=>{if(!d.opened&&d.style.display!=='none')d.style.display='none'});
var kind=()=>{const t=deep('ytve-endscreen-editor-options-panel')[0].innerText;return/동영상 요소/.test(t)?'V':/구독 요소/.test(t)?'C':'?'};
var pos=t=>{const B=BOX(),o=OV().find(o=>o.t===t);return[(o.x-B.x)/B.width,(o.y-B.y)/B.height]};
var sel=async t=>{hideP();const o=OV().find(o=>o.t===t),x=o.x+o.w/2,y=o.y+o.h/2,el=o.e.shadowRoot?.elementFromPoint(x,y)||document.elementFromPoint(x,y);for(const k of['pointerdown','mousedown','pointerup','mouseup','click'])el.dispatchEvent(new(k[0]=='p'?PointerEvent:MouseEvent)(k,{bubbles:true,composed:true,cancelable:true,clientX:x,clientY:y,buttons:/down/.test(k)?1:0,pointerId:1,isPrimary:true,view:window}));await W(500)};
var selx=async t=>{for(let i=0;i<4;i++){if(kind()===t)return true;await sel(t);await wt(()=>kind()===t,1500)}return kind()===t};
var drag=async(el,dx,dy)=>{hideP();const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=el.getRootNode().elementFromPoint?.(x,y)||document.elementFromPoint(x,y);const ev=(n,X,Y,b)=>{const o={bubbles:true,composed:true,cancelable:true,clientX:X,clientY:Y,screenX:X,screenY:Y,buttons:b,button:0,pointerId:1,isPrimary:true,view:window};return[new PointerEvent('pointer'+n,o),new MouseEvent('mouse'+n,o)]};for(const e of ev('down',x,y,1))t.dispatchEvent(e);await W(60);for(let i=1;i<=8;i++){for(const e of ev('move',x+dx*i/8,y+dy*i/8,1))document.dispatchEvent(e);await W(30)}for(const e of ev('up',x+dx,y+dy,0))document.dispatchEvent(e);await W(300)};
var place=async(t,fx,fy)=>{for(let i=0;i<5;i++){const[a,b]=pos(t);if(Math.abs(a-fx)<.012&&Math.abs(b-fy)<.02)return true;if(!await selx(t))return'선택 안 됨';await W(300);const B=BOX(),o=OV().find(o=>o.t===t);await drag(o.e,(fx-pos(t)[0])*B.width,(fy-pos(t)[1])*B.height)}return'자리 '+pos(t)};
var arrange=async P=>{for(let i=0;i<3;i++){await place('C',...P.C);await place('V',...P.V);if([['C',P.C],['V',P.V]].every(([t,q])=>Math.abs(pos(t)[0]-q[0])<.015&&Math.abs(pos(t)[1]-q[1])<.025))return true}return[pos('C'),pos('V')]};
var fmt=s=>{const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=Math.floor(s)%60,f=Math.floor((s%1)*24+.01),z=v=>String(v).padStart(2,'0');return(h?h+':'+z(m):m)+':'+z(x)+':'+z(f)};
var parseT=t=>{const a=t.split(':').map(Number),f=a.pop();return a.reduce((p,c)=>p*60+c,0)+f/30};
var tin=id=>deep('input',deep('ytve-framestamp-input').find(e=>e.id===id&&vis(e))).filter(vis)[0];
var setStart=async(t,s)=>{for(let k=0;k<3;k++){if(!await selx(t))continue;await W(300);const i=tin('start-input');i.focus();setv(i,fmt(s));ent(i,['keydown','keypress','keyup']);i.blur();await W(700);if(Math.abs(parseT(tin('start-input').value)-s)<.4)return true}return tin('start-input')?.value};
var modalOpen=()=>deep('ytve-framestamp-input').some(vis);
var pick=async vid=>{if(!await selx('V'))return'선택';const rb=await wt(()=>deep('tp-yt-paper-radio-button').find(e=>e.id==='choose-video'&&vis(e)),4000);if(!rb)return'라디오';rb.click();let inp=await wt(()=>deep('ytcp-video-pick-dialog input').filter(vis)[0],3000);if(!inp)return'고르기 창(이미 특정 동영상이면 next:0으로)';await W(800);inp.focus();setv(inp,vid);ent(inp,['keydown','keyup']);const cd=await wt(()=>{const c=deep('ytcp-entity-card').filter(vis);return c.length===1&&c[0].innerHTML.includes('vi/'+vid)?c[0]:null},15000);if(!cd)return'검색 안 됨';await W(400);cd.click();await W(2500);hideP();return true};
var closeM=async()=>{if(!modalOpen())return;const x=deep('ytcp-video-pick-dialog #close-button,ytcp-video-pick-dialog ytcp-icon-button').filter(vis)[0];if(x){x.click();await W(800)}deep('button').filter(vis).find(b=>b.innerText.trim()==='변경사항 저장 안함')?.click();await W(1500);deep('button').filter(vis).find(b=>/^(변경사항 )?(삭제|저장 안함|나가기)$/.test(b.innerText.trim()))?.click();await wt(()=>!modalOpen(),6000)};
var FIX=async j=>{await closeM();if(!location.pathname.includes(j.id)){history.pushState({},'',`/video/${j.id}/edit`);dispatchEvent(new PopStateEvent('popstate',{state:{}}));await W(5000)}
 const l=await wt(()=>location.pathname.includes(j.id)&&deep('#endscreen-editor-link').filter(vis)[0],20000);if(!l)return'링크';await W(1000);l.click();if(!await wt(()=>modalOpen()&&OV().length===2,25000))return'편집기 '+OV().length;await W(1500);
 const en=parseT(tin('end-input').value);if(Math.abs(en-j.D)>1.5)return'다른 영상? '+en;let r;
 if(j.next){r=await pick(j.next);if(r!==true)return'추천 '+r}
 r=await arrange({C:j.C||pos('C'),V:j.V||pos('V')});if(r!==true)return'자리 '+JSON.stringify(r);
 for(const t of['C','V']){r=await setStart(t,j.s);if(r!==true)return'시작 '+t+r}
 await W(400);const sv=deep('button').filter(vis).filter(b=>b.innerText.trim()==='저장').pop();if(!sv||sv.disabled)return'저장 단추';sv.click();if(!await wt(()=>!modalOpen(),12000))await closeM();/* 저장은 됐는데 창만 남는 일이 있음 → PR로 확인 */await W(1200);return'ok'};
var R2={},Q2='',STOP=0;
var ALLQ=async L=>{Q2='시작';for(const j of L){if(STOP)break;for(let k=0;k<3;k++){Q2=j.id+k;R2[j.id]=await FIX(j).catch(e=>'오류 '+e);if(R2[j.id]==='ok')break}await closeM().catch(()=>0)}Q2='끝'};
/* www.youtube.com 탭에서만 */
var PR=async id=>{const h=await fetch('/watch?v='+id+'&_='+Date.now(),{cache:'no-store'}).then(r=>r.text());let s=h.slice(h.indexOf('var ytInitialPlayerResponse = ')+30),d=0,q=0,e=0,k=0;for(;k<s.length;k++){const c=s[k];if(q){if(e)e=0;else if(c==='\\')e=1;else if(c==='"')q=0}else if(c==='"')q=1;else if(c==='{')d++;else if(c==='}'&&--d===0)break}return(JSON.parse(s.slice(0,k+1)).endscreen?.endscreenRenderer?.elements||[]).map(x=>{x=x.endscreenElementRenderer;return[x.style[0],x.startMs/1000,x.endMs/1000,+x.left.toFixed(3),+x.top.toFixed(3),x.endpoint?.watchEndpoint?.videoId||'']})};
