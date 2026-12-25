/* 問い合わせフォーム */
(function(){
  var X=window.NEXT,C=X.config,D=document,$=function(i){return D.getElementById(i)},F=$('cform'),st=$('st'),send=$('send'),t0=Date.now(),busy=false,open=!!(C.contact&&C.endpoint);
  var rid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'r'+Date.now()+Math.random().toString(36).slice(2,12);
  $('c-closed').hidden=open;if(!open){send.disabled=true;send.textContent='受付の開始をお待ちください'}
  function check(n){var e=F.elements[n],v=n==='consent'?e.checked:e.value.trim();
    var m=n==='email'?(!v?'メールアドレスを入力してください。':/^[^\s@,;:"<>()]+@[^\s@,;:"<>()]+\.[A-Za-z0-9-]{2,}$/.test(v)?'':'メールアドレスの形をご確認ください（例：name@example.com）。'):v?'':n==='message'?'聞きたいことを入力してください。':'個人情報の取扱いをご確認のうえ、チェックを入れてください。';
    $('e-'+n).textContent=m;m?e.setAttribute('aria-invalid','true'):e.removeAttribute('aria-invalid');return m}
  F.addEventListener('input',function(e){var x=$('e-'+e.target.name);if(x&&x.textContent)check(e.target.name)});
  function fail(m){st.className='st ng';st.textContent=m;send.disabled=false;send.textContent='もう一度送信する';busy=false}
  F.addEventListener('submit',function(e){e.preventDefault();if(!open||busy)return;
    var bad=['email','message','consent'].filter(check);if(bad.length){F.elements[bad[0]].focus();return}
    busy=true;send.disabled=true;send.textContent='送信しています';st.className='st';st.textContent='';
    var ac=new AbortController(),tm=setTimeout(function(){ac.abort()},25000);
    fetch(C.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},signal:ac.signal,body:JSON.stringify({kind:'contact',requestId:rid,name:F.elements.name.value,email:F.elements.email.value.trim(),message:F.elements.message.value.trim(),consent:true,trap:F.elements.nx_check.value,elapsed:Date.now()-t0,src:X.src})}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(r){clearTimeout(tm);
      if(!r.ok)return fail(r.message||'送信できませんでした。時間をおいて、もう一度お試しください。');
      X.track('contact_complete',{});F.hidden=true;$('done').hidden=false;$('done').focus()}).catch(function(){clearTimeout(tm);fail('通信がうまくいきませんでした。入力した内容は残っています。もう一度送信してください。')});
  });
})();
