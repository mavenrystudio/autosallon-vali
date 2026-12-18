const fs = require('fs');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const H = { 'User-Agent': UA, 'Referer': 'https://www.facebook.com/', 'Accept-Language': 'en-US,en;q=0.9' };
(async () => {
  const pid = process.argv[2] || '122233384772480060';
  const url = 'https://www.facebook.com/plugins/post.php?href=' +
    encodeURIComponent('https://www.facebook.com/61564401827268/posts/' + pid) + '&show_text=true';
  const html = await (await fetch(url, { headers: H })).text();
  fs.writeFileSync('debug_plugin.html', html);
  console.log('len', html.length);
  const all = [...new Set([...html.matchAll(/https:\/\/[a-z0-9.-]*fbcdn\.net[^"'\\ )]+/g)].map(m => m[0].replace(/&amp;/g, '&')))];
  console.log('all fbcdn urls:', all.length);
  const files = all.map(u => (u.match(/\/([0-9]+_[0-9]+_[0-9]+)_n\.jpg/) || [])[1]).filter(Boolean);
  console.log('distinct photo filenames:', new Set(files).size);
  console.log('mentions all_subattachments:', html.indexOf('all_subattachments'));
  console.log('mentions attachments:', (html.match(/attachments/gi) || []).length);
  console.log('scontent count:', (html.match(/scontent/g) || []).length);
  console.log('media ids:', [...new Set([...html.matchAll(/fbid=(\d{15,20})/g)].map(m => m[1]))].length);
})();
