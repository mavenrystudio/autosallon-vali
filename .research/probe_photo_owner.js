const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
const PAGE_ID = '61564401827268';

async function probe(url) {
  const r = await fetch(url, { headers: H });
  const html = await r.text();
  const own = html.match(/permalink\.php\?story_fbid=(\d+)&(?:amp;)?id=61564401827268/);
  const mi = html.indexOf('data-testid="post_message"');
  let cap = null;
  if (mi > -1) {
    const g0 = html.indexOf('>', mi);
    let chunk = html.slice(g0 + 1, g0 + 60000);
    const end = chunk.search(/data-testid="(?!post_message)[a-z_]+"/);
    if (end > 0) chunk = chunk.slice(0, end);
    cap = chunk.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').trim().slice(0, 90);
  }
  return { len: html.length, canon: own ? own[1] : null, cap };
}

(async () => {
  const target = process.argv[2];
  const photoIds = process.argv.slice(3);
  console.log('POST', target, JSON.stringify(await probe(`https://www.facebook.com/plugins/post.php?href=${encodeURIComponent('https://www.facebook.com/' + PAGE_ID + '/posts/' + target)}&show_text=true`)));
  for (const p of photoIds) {
    const r = await probe(`https://www.facebook.com/plugins/post.php?href=${encodeURIComponent('https://www.facebook.com/photo.php?fbid=' + p)}&show_text=true`);
    console.log('PHOTO', p, JSON.stringify(r));
  }
})();
