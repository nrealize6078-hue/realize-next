/* 共通：流入元の記録、計測、部門さがし、下部バー */
(function(){document.documentElement.classList.add('js');
  var C=window.NEXT_CONFIG||{}, D=document, S;
  try{S=sessionStorage}catch(e){S={getItem:function(){},setItem:function(){}}}
  // 流入元（最初に来たときの値を、同じ訪問のあいだ保つ）
  var q=new URLSearchParams(location.search), src=null;
  try{src=JSON.parse(S.getItem('next_src'))}catch(e){}
  if(!src||q.get('utm_source')||q.get('from')){
    var r='';try{r=D.referrer?new URL(D.referrer).hostname:''}catch(e){} if(r===location.hostname) r='';
    var c=function(k){return (q.get(k)||'').replace(/[^\w.\-ぁ-んァ-ヶ一-龠ー]/g,'').slice(0,60)};
    src={source:c('utm_source')||c('from'),medium:c('utm_medium'),campaign:c('utm_campaign'),content:c('utm_content'),referrer:r.slice(0,80),landing:location.pathname.split('/').pop()||'index.html'};
    try{S.setItem('next_src',JSON.stringify(src))}catch(e){}
  }
  // 計測：GA4のIDがあるときだけ読み込む。個人情報は送らない
  window.dataLayer=window.dataLayer||[];
  if(/^G-[A-Z0-9]+$/.test(C.ga4||'')){var g=D.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id='+C.ga4;D.head.appendChild(g);window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',C.ga4)}
  function track(n,p){p=p||{};if(window.gtag)gtag('event',n,p);else dataLayer.push(Object.assign({event:n},p))}
  window.NEXT={src:src,track:track,config:C,store:S};
  D.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');if(!a)return;
    if(a.dataset.cta)track('cta_click',{place:a.dataset.cta});
    if(a.dataset.line)track('line_click',{place:a.dataset.line});
    if('tomori' in a.dataset)track('tomori_click',{});if('contact' in a.dataset)track('contact_click',{});
  });
  var L=C.consultLine||C.tomoriLine;if(L)D.querySelectorAll('[data-line]').forEach(function(a){a.href=L});
  if(!('IntersectionObserver' in window))D.querySelectorAll('[data-in]').forEach(function(x){x.classList.add('is-in')});
  if('IntersectionObserver' in window){
    var vi=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting||x.boundingClientRect.top<0){x.target.classList.add('is-in');vi.unobserve(x.target)}})},{rootMargin:'0px 0px -14% 0px'});D.querySelectorAll('[data-in]').forEach(function(x){vi.observe(x)});
    var o=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){track('field_view',{field:x.target.dataset.view});o.unobserve(x.target)}})},{rootMargin:'-40% 0px -40% 0px'});
    D.querySelectorAll('[data-view]').forEach(function(x){o.observe(x)});
    var hero=D.querySelector('.hero'),bar=D.getElementById('bar'),last=D.querySelector('.last');
    if(hero&&bar){var on={h:true,l:false},b=function(){bar.hidden=on.h||on.l||on.t};
      new IntersectionObserver(function(e){on.h=e[0].isIntersecting;b()}).observe(hero);
      new IntersectionObserver(function(e){on.l=e[0].isIntersecting||e[0].boundingClientRect.top<0;b()}).observe(last);
      new IntersectionObserver(function(e){on.t=e[0].isIntersecting;b()}).observe(D.querySelector(matchMedia('(max-width:760px)').matches?'.talk-f':'.talk'))}
  }
  // 部門さがし
  var N={business:'営業・ビジネス部門',technology:'エンジニア・テクノロジー部門',creative:'クリエイティブ・創作部門'},R=D.getElementById('pick-r');
  if(R){var ch=[].slice.call(D.querySelectorAll('.chips button'));ch.forEach(function(x){x.addEventListener('click',function(){
    x.setAttribute('aria-pressed',x.getAttribute('aria-pressed')!=='true');
    var on=ch.filter(function(y){return y.getAttribute('aria-pressed')==='true'}),n={};
    on.forEach(function(y){n[y.dataset.f]=(n[y.dataset.f]||0)+1});
    try{S.setItem('next_like',JSON.stringify(on.map(function(y){return y.textContent})))}catch(e){}
    R.hidden=!on.length;if(!on.length)return;
    var k=Object.keys(n).filter(function(f){return f!=='undecided'}),m=Math.max.apply(null,k.map(function(f){return n[f]}));
    var t=k.filter(function(f){return n[f]===m}),p=R.firstChild,b=R.lastChild;b.textContent='';
    var closed=!(C.accepting&&C.endpoint),add=function(h,s,c){if(closed)s=s.replace(/この部門に応募する|まとめて応募する/,'応募フォームを見る').replace('決めずに応募する','決めずにフォームを見る');var a=D.createElement('a');a.className='btn '+c;a.href=h;a.textContent=s;if(/entry/.test(h))a.dataset.cta='pick';b.appendChild(a)};
    if(!k.length){p.textContent='大丈夫。決めずに話しにくる人も歓迎です。';add('entry.html?field=undecided','決めずに応募する','dark')}
    else{p.textContent=t.length===1?N[t[0]]+'が近そうです。':t.length===2?t.map(function(f){return N[f]}).join('と')+'、どちらも合いそうです。':'3つの部門、どれも楽しめそうです。';
      t.length===1?(add('#'+t[0],'仕事を見る','dark'),add('entry.html?field='+t[0],'この部門に応募する','white')):(t.forEach(function(f){add('#'+f,N[f].replace(/部門$/,'')+'を見る','white')}),add('entry.html?field=multi','まとめて応募する','dark'))}
    var la=D.querySelector('.talk .line').cloneNode(true);la.dataset.line='pick';b.appendChild(la);
    // スマホは選択肢の下に結果が隠れるので、見える位置まで送る
    if(matchMedia('(max-width:760px)').matches)R.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    track('field_pick',{field:k.length?t.join('+'):'undecided'});
  })})}
  // 受付前：押す前に「まだ応募できない」と分かる言葉にする
  D.documentElement.classList.toggle('pre',!(C.accepting&&C.endpoint));D.querySelectorAll('[data-cc]').forEach(function(x){x.hidden=!!(C.contact&&C.endpoint)});
  if(C.accepting&&C.endpoint)D.querySelectorAll('[data-closed]').forEach(function(e){e.hidden=true});if(!(C.accepting&&C.endpoint)){D.querySelectorAll('a[data-cta]').forEach(function(a){a.textContent=a.dataset.cta==='header'?'フォームを見る':/^(hero|final|bar)$/.test(a.dataset.cta)?'応募フォームを見る':a.dataset.cta==='undecided'?'部門を決めずにフォームを見る':a.textContent.replace(/に応募する$/,'のフォームを見る')});D.querySelectorAll('[data-closed]').forEach(function(x){x.hidden=false})}
  // 完了ページ：受付番号
  var id=D.getElementById('rid');if(id){var v='';try{v=S.getItem('next_done')||''}catch(e){} if(/^N-[0-9A-Z-]{6,24}$/.test(v)){id.querySelector('b').textContent=v;id.hidden=false}var nm=S.getItem('next_mail')==='0';if(nm){D.getElementById('m1').hidden=true;D.getElementById('m2').hidden=true;D.getElementById('m0').hidden=false}}
})();
