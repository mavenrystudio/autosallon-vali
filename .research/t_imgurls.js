const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const HDRS = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
(async () => {
  const pid = '122233384772480060';
  const url = 'https://www.facebook.com/plugins/post.php?href=' + encodeURIComponent('https://www.facebook.com/' + pid) + '&show_text=true';
  const r = await fetch(url, { headers: HDRS });
  const html = await r.text();
  console.log('status', r.status, 'len', html.length);
  const imgs = [...html.matchAll(/https:\/\/scontent[^"'\\ ]+?\.jpg[^"'\\ ]*/g)].map(m => m[0].replace(/&amp;/g, '&'));
  const uniq = [...new Set(imgs)];
  console.log('img urls:', uniq.length);
  uniq.slice(0, 6).forEach(u => console.log('  ', u.slice(0, 170)));
  const files = uniq.map(u => (u.match(/\/([0-9]+_[0-9]+_[0-9]+)_n\.jpg/) || [])[1]).filter(Boolean);
  console.log('filenames:', files.length, files.slice(0, 8));
  console.log('has oh/oe:', uniq.filter(u => /oh=/.test(u)).length);
})();
