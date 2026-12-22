/* a stand-in player for the tests: collects people, feeds the ship, runs from bigger crowds */
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
// a decent human: collects, feeds, avoids stronger squads, hunts weaker ones, takes stations when able. skill = how early they notice danger
function bot(S,skill=1){return w=>{if((w.lagT=(w.lagT||0)-1/60)>0)return;w.lagT=(1-skill)*.7;const P=S.P,l=w.lead*3,at=[P[l],P[l+1],P[l+2]];let t=null;
 const pad=S.pads.slice().sort((a,b)=>far(a.p,at)-far(b.p,at))[0].p;
 for(const o of S.swarms){if(!o||o===w||!o.alive||(!S.arrived&&o.id>1))continue;const d=far(o.c,at)-o.rad-o.reach;if(o.eff>w.count&&d<(o.id===PlanetSim.CHIEF?13:7)*skill){t=[2*at[0]-o.c[0],2*at[1]-o.c[1],2*at[2]-o.c[2]];if(S.city)t=S.away(w.lead,o.c,w.h,at);break}}
 if(!t&&w.carry>=w.limit)t=pad;
 if(!t&&!w.coat&&!(w.mega>0)){let bd=30;for(const b of S.boosts||[])if(b.alive){const q=far(b.p,at);if(q<bd){bd=q;t=b.p}}}
 if(!t&&w.mega>3&&w.carry<w.limit*.9){let bd=24;for(const o of S.props){if(o.gone||!(o.box||o.kind==='hut'))continue;const q=far([o.x,o.y,o.z],at);if(q<bd){bd=q;t=[o.x,o.y,o.z]}}}
 if(!t){const st=S.stations.filter(s=>s.alive).sort((a,b)=>a.need-b.need)[0];if(st&&w.count>=st.need*1.05&&w.carry<w.limit*.8)t=st.p}
 if(!t&&globalThis.process?.env.DEMO&&w.carry<w.limit&&w.count>=320){let bd=14;for(const o of S.props){if(o.gone)continue;const e=S.TUNE.eat[o.kind];if(!e||(o.worth||e[1])<2||w.count<e[0])continue;const q=far([o.x,o.y,o.z],at)-(o.worth||e[1])*.2;if(q<bd){bd=q;t=[o.x,o.y,o.z]}}}
 if(!t)for(const o of S.swarms){if(!o||o===w||!o.alive||(!S.arrived&&o.id>1))continue;const d=far(o.c,at);if(o.eff<w.count*.85&&d<18)t=o.c}
 if(!t){let bd=1e9;for(let i=0;i<S.MAX;i++)if(S.owner[i]===0){const q=(P[i*3]-at[0])**2+(P[i*3+1]-at[1])**2+(P[i*3+2]-at[2])**2;if(q<bd){bd=q;t=[P[i*3],P[i*3+1],P[i*3+2]]}}}
 if(w.go<2){w.j=.5;w.k=Math.random()*2-1} if((w.j=(w.j||0)-1/60)>0)t=[t[0]+w.k*30,t[1]-w.k*30,t[2]+w.k*20];
 t=S.nav(at,t);S.steer([t[0]-at[0],t[1]-at[1],t[2]-at[2]])}}
if (typeof module !== 'undefined') module.exports = bot;
