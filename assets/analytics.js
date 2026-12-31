// Googleアナリティクス（GA4）の計測。lp / taiken / apply / contact / madori / line の6ページで読み込む。
// 同意書・モニター用・スタッフ用ページには入れない。
(function () {
  // GA4の測定ID（プロパティ「みま活」のウェブストリーム）。空にすると計測が止まる
  var ID = 'G-SED4MM8VEC';

  window.mmTrack = function () {};
  // 確認用プレビューや手元の表示は数えない
  if (!ID || location.hostname !== 'mimakatsu.lagunova.net') return;

  var params = new URLSearchParams(location.search);

  // 運営メンバーの端末を除外する。?notrack=1 で一度開くと以後その端末は数えない（?notrack=0 で解除）
  try {
    if (params.get('notrack') === '1') localStorage.setItem('mm_notrack', '1');
    if (params.get('notrack') === '0') localStorage.removeItem('mm_notrack');
    if (localStorage.getItem('mm_notrack')) return;
  } catch (e) { /* 保存できないブラウザでは除外しない */ }

  // 相談番号（?ref=S-0007）などをGoogleに送らないよう、流入元の目印（utm_）だけ残す
  function clean(url) {
    try {
      var u = new URL(url);
      var keep = new URLSearchParams();
      u.searchParams.forEach(function (v, k) {
        if (/^utm_/.test(k) || k === 'gclid') keep.append(k, v);
      });
      u.search = keep.toString();
      u.hash = '';
      return u.href;
    } catch (e) { return ''; }
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  var payment = params.get('payment');
  gtag('js', new Date());
  gtag('config', ID, {
    page_location: clean(location.href),
    page_referrer: clean(document.referrer),
    // Stripeの決済画面から戻った人を「Stripeからの流入」と数えない
    ignore_referrer: !!payment,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  // 名前・電話番号などフォームの入力内容は渡さないこと
  window.mmTrack = function (name, data) { gtag('event', name, data || {}); };

  // LINE相談へのリンク（line.html は開いた時点で数えるので除く）
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="lin.ee/"]:not([data-counted])');
    if (a) window.mmTrack('line_click', { link_text: a.textContent.trim().slice(0, 60) });
  });

  // 決済完了（再読み込みしても1回だけ数える）
  if (payment === 'success') {
    try {
      if (sessionStorage.getItem('mm_apply_done')) return;
      sessionStorage.setItem('mm_apply_done', '1');
    } catch (e) { /* 保存できなくても計測はする */ }
    window.mmTrack('apply_complete');
  }
})();
