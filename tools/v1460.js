/* ================= v1.46.0 소리 균형: 실내·깊은 바다·신비한 세계 =================
   로드맵 D4(소리) 2단계.
   - 집 안: 바깥 자연 소리(개울·매미·풀벌레·지역 소리)가 벽 너머처럼 작고 먹먹하게 들려요.
   - 깊은 바다: 숲 소리(개울·매미·풀벌레)는 꺼지고 바다 소리만 남아요.
   - 신비한 세계: 매미·풀벌레 소리를 줄여서 요정 방울이 잘 들려요.
   자연 소리 묶음(ambG) 뒤에 필터와 음량을, 숲 소리 3가지 뒤에 음량 하나(fg)를 끼워서 바꿔요. 설정의 '자연 소리' 끄기는 그대로 따라요.
   저장: 새 칸 없음(저장 v13 그대로). */
const AUD146={lp:null,g:null,fg:null,mode:'out',err:null,n:0};
function err146(e){if(!AUD146.err){AUD146.err=String(e&&e.stack||e).slice(0,800);console.warn('v146',e);}}
function aud146Ins(){if(!AC||!ambG||AUD146.lp)return !!AUD146.lp;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=0.4;const g=AC.createGain();g.gain.value=1;
  try{ambG.disconnect();}catch(e){}ambG.connect(lp);lp.connect(g);g.connect(master);AUD146.lp=lp;AUD146.g=g;
  const fg=AC.createGain();fg.gain.value=1;fg.connect(ambG);for(const x of[streamG,cicG,nightG]){if(!x)continue;try{x.disconnect();}catch(e){}x.connect(fg);}AUD146.fg=fg;return true;}
function aud146Mode(){if(typeof HOME!=='undefined'&&HOME.on)return 'in';if(typeof SEA!=='undefined'&&SEA.on)return 'sea';if(typeof ANOM!=='undefined'&&ANOM.on)return 'fairy';return 'out';}
/* 묶음 뒤: 필터 주파수, 음량 / 숲 소리 3가지에 곱할 값 */
const M146={out:{f:20000,v:1,forest:1},in:{f:650,v:0.45,forest:1},sea:{f:20000,v:1,forest:0},fairy:{f:20000,v:1,forest:0.35}};
function aud146Frame(){if(!AC||!aud146Ins())return;const m=aud146Mode(),M=M146[m],t=AC.currentTime;
  if(m!==AUD146.mode){AUD146.mode=m;AUD146.n++;}
  AUD146.lp.frequency.setTargetAtTime(M.f,t,0.25);AUD146.g.gain.setTargetAtTime(M.v,t,0.25);
  AUD146.fg.gain.setTargetAtTime(M.forest,t,0.3);}
{const _ua146=updAudio;updAudio=function(){_ua146();try{aud146Frame();}catch(e){err146(e);}};}
if(window.__dbg)Object.assign(window.__dbg,{AUD146,M146,aud146Mode});
