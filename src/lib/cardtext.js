/* Card text, styled the same way everywhere (Z, 2026-12-12): [timing] words as small colored labels like on the cards
   ([Activate: Main] / [On Play] blue, [Once Per Turn] pink, [Trigger] yellow, [DON!! x1] dark), {Types} in bold.
   Later (with regular search) the {Types} and names become tappable. */
const CTEXT={
  kind(k){return /once per turn/i.test(k)?'turn':/trigger/i.test(k)?'trig':/don!!/i.test(k)?'don':
    /^(activate|on play|when attacking|on k\.o\.|main|counter|blocker|rush|double attack|banish|on block|your turn|opponent's turn|end of your turn|on your opponent's attack)/i.test(k)?'act':'other'},
  html(t){return esc(t||'').replace(/\[([^\]]+)\]/g,(m,k)=>`<span class="kw kw-${CTEXT.kind(k)}">${k}</span>`).replace(/\{([^}]+)\}/g,'<b class="ty">$1</b>')},
};
