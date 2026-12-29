/* The different-looking arts Bandai's English list leaves out, like Kaya's Winner Pack full art (arts.json, made
   by tools/arts.py). They join their card's versions, after Bandai's own, so "all arts" shows them everywhere.
   Stamped look-alikes aren't in the file, on purpose (Z doesn't want them in search). */
const ARTS={
  load(){return fetch(CONFIG.artsUrl,{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j){ARTS.put(j);PRICES.show()}}).catch(()=>{})},
  put(j){
    E.applyArts(Object.entries(j.x).flatMap(([card_id,l])=>l.map(([tcg_pid,label,set_name])=>({card_id,tcg_pid,label,set_name}))));
    /* the set and rarity filters know Bandai's words, so each one takes its card's rarity and Bandai's name for promos */
    for(const cid in j.x){const c=E.BY[cid];if(c)c.ver.forEach(v=>{if(E.tcgPid(v[0])){v[1]=c.ver[0][1];if(v[2]==='Promo')v[2]='Promotion card'}})}
  },
};
