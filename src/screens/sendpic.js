/* a list as a picture (⋯ on its page); a deck's is the "picture" tab of its share pop-up */
SCREENS.sendpic=p=>{const l=LIB.byId(p.id);if(!l)return '';
  return `<div class="pop-head"><div class="pop-title"><div class="cw-name">${esc(W('pcList'))}</div><div class="sub">${esc(l.name)}</div></div><button class="round dark" data-close aria-label="${esc(W('close'))}">${ICON.x}</button></div><div class="pop-body">${DECKPIC.html(l)}</div>`};
SCREENS.sendpic.popup=true;SCREENS.sendpic.ready=DECKPIC.ready;
