/* 応募フォーム：引き継ぎ、入力の確認、送信（二重送信防止・時間切れの再送は同じ番号で重複しない） */
(function(){
  var X=window.NEXT,C=X.config,D=document,$=function(i){return D.getElementById(i)},F=$('form'),st=$('st'),send=$('send'),t0=Date.now(),busy=false,started=false,sent=false;
  var J={business:['インサイドセールス','アウトサイドセールス'],technology:['iOSアプリエンジニア','Androidアプリエンジニア','Webデザイナー'],creative:['動画クリエイター','シナリオライター','SNSマーケター','動画撮影・カメラマン']};
  var open=!!(C.accepting&&C.endpoint);
  $('closed').hidden=open;if(!open){send.disabled=true;send.textContent='受付の開始をお待ちください'}
  var rid=X.store.getItem('next_rid');if(!rid){rid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'r'+Date.now()+Math.random().toString(36).slice(2,12);try{X.store.setItem('next_rid',rid)}catch(e){}}
  function jobs(){var v=(F.elements.field.value),L=v==='multi'?[].concat(J.business,J.technology,J.creative):J[v]||[],keep=[].map.call(F.querySelectorAll('[name=jobs]:checked'),function(i){return i.value});
    $('f-jobs').hidden=!L.length;$('jobs').textContent='';L.forEach(function(n){var l=D.createElement('label'),i=D.createElement('input'),s=D.createElement('span');i.type='checkbox';i.name='jobs';i.value=n;i.checked=keep.indexOf(n)>=0;s.textContent=n;l.append(i,s);$('jobs').append(l)})}
  var p=new URLSearchParams(location.search).get('field'),pre=p&&/^(business|technology|creative|multi|undecided)$/.test(p)&&F.querySelector('[name=field][value='+p+']');if(pre){pre.checked=true}jobs();
  try{var like=JSON.parse(X.store.getItem('next_like')||'[]');if(like.length&&!F.elements.reason.value)F.elements.reason.value='好きなこと：'+like.join('、')}catch(e){}
  X.track('form_view',{field:p||''});
  F.addEventListener('input',function(e){if(!started){started=true;X.track('form_start',{})}if(e.target.name==='field')jobs();var n=e.target.name;if($('e-'+n)&&$('e-'+n).textContent)show(n,check(n))});
  var V=function(n){var e=F.elements[n];return n==='consent'?e.checked:(e.value||'').trim()};
  function check(n){var v=V(n);switch(n){
    case'field':return v?'':'部門を選んでください。決まっていなければ「まだ決まっていない」で大丈夫です。';
    case'name':return v?'':'氏名を入力してください。';case'school':return v?'':'学校名を入力してください。';case'grade':return v?'':'学年を入力してください。';
    case'email':return !v?'メールアドレスを入力してください。':/^[^\s@,;:"<>()]+@[^\s@,;:"<>()]+\.[A-Za-z0-9-]{2,}$/.test(v)?'':'メールアドレスの形をご確認ください（例：name@example.com）。';
    case'tel':return !v||/^[+0-9()\-\s]{9,20}$/.test(tel(v))?'':'電話番号は数字で入力してください。空欄でも応募できます。';
    case'consent':return v?'':'個人情報の取扱いをご確認のうえ、チェックを入れてください。'}return''}
  function tel(v){return v.replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248)}).replace(/[‐‑–—−ー－]/g,'-').replace(/（/g,'(').replace(/）/g,')').replace(/＋/g,'+')}
  window.addEventListener('pageshow',function(e){if(e.persisted&&sent)location.reload()});
  function show(n,m){var e=F.elements[n];$('e-'+n).textContent=m;(n==='field'?[].slice.call(e):[e]).forEach(function(i){m?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid')})}
  var ALL=['field','name','school','grade','email','tel','consent'];
  ALL.forEach(function(n){if(n!=='field'&&n!=='consent')F.elements[n].addEventListener('blur',function(){if(V(n))show(n,check(n))})});
  function fail(m){st.className='st ng';st.textContent=m;send.disabled=false;send.textContent='もう一度送信する';busy=false}
  F.addEventListener('submit',function(e){e.preventDefault();if(!open||busy)return;
    var bad=ALL.filter(function(n){var m=check(n);show(n,m);return m}),B=$('errs');B.textContent='';B.hidden=!bad.length;
    if(bad.length){var h=D.createElement('p'),u=D.createElement('ul');h.textContent='入力を確認してください（'+bad.length+'か所）';bad.forEach(function(n){var l=D.createElement('li'),a=D.createElement('a'),i=F.elements[n];a.href='#'+(n==='field'?'f-field':n);a.textContent=check(n);a.onclick=function(ev){ev.preventDefault();(n==='field'?i[0]:i).focus()};l.append(a);u.append(l)});B.append(h,u);B.focus();B.scrollIntoView({block:'center'});return}
    busy=true;send.disabled=true;send.textContent='送信しています';st.className='st';st.textContent='';
    var d={requestId:rid,field:V('field'),jobs:[].map.call(F.querySelectorAll('[name=jobs]:checked'),function(i){return i.value}),name:V('name'),school:V('school'),grade:V('grade'),email:V('email'),tel:tel(V('tel')),reason:V('reason'),consent:true,trap:F.elements.nx_check.value,elapsed:Date.now()-t0,src:X.src,device:matchMedia('(max-width:760px)').matches?'スマホ':'PC・タブレット'};
    var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},25000);
    fetch(C.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),signal:ac.signal}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(r){clearTimeout(tm);
      if(!r.ok)return fail(r.message||'送信できませんでした。時間をおいて、もう一度お試しください。');
      X.track('apply_complete',{field:d.field});try{X.store.setItem('next_done',r.receipt||'');X.store.setItem('next_mail',r.mail===false?'0':'1');['next_rid','next_like'].forEach(function(k){X.store.removeItem(k)})}catch(e){}
      sent=true;location.href='thanks.html'}).catch(function(){clearTimeout(tm);fail('通信がうまくいきませんでした。入力した内容は残っています。電波のよい場所で、もう一度送信してください。')});
  });
})();
