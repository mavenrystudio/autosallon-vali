function() {
  var html = document.documentElement.innerHTML;
  var out = {};
  var m;
  var re = /doc_id["'\\:\s]+(\d{6,})/g;
  var ids = [];
  while ((m = re.exec(html)) !== null) if (ids.indexOf(m[1]) === -1) ids.push(m[1]);
  out.docIds = ids.slice(0, 20);
  re = /["']lsd["']\s*:\s*["']([A-Za-z0-9_-]{10,})["']/g;
  var lsd = [];
  while ((m = re.exec(html)) !== null) if (lsd.indexOf(m[1]) === -1) lsd.push(m[1]);
  out.lsd = lsd.slice(0, 5);
  re = /["']jazoest["']\s*:\s*(\d+)/g;
  var jz = [];
  while ((m = re.exec(html)) !== null) if (jz.indexOf(m[1]) === -1) jz.push(m[1]);
  out.jazoest = jz.slice(0, 3);
  re = /["']__spin[^"']*["']\s*:\s*(\d+)/g;
  var sp = [];
  while ((m = re.exec(html)) !== null) if (sp.indexOf(m[1]) === -1) sp.push(m[1]);
  out.spin = sp.slice(0, 3);
  // fb_dtsg
  re = /["']DTSGInitialData["']\s*,\s*\{[^}]*?["']token["']\s*:\s*["']([^"']+)["']/g;
  var dtsg = [];
  while ((m = re.exec(html)) !== null) if (dtsg.indexOf(m[1]) === -1) dtsg.push(m[1]);
  out.dtsg = dtsg.slice(0, 3);
  re = /"DTSGInitialData"[\s\S]{0,300}/g;
  var dd = html.match(re);
  out.dtsgRaw = dd ? dd[0].slice(0, 300) : null;
  // query names
  re = /"([A-Za-z]+(?:Timeline|Feed|Photos|Albums|Profile)[A-Za-z]*)"/g;
  var qn = [];
  while ((m = re.exec(html)) !== null) if (qn.indexOf(m[1]) === -1) qn.push(m[1]);
  out.queryNames = qn.slice(0, 20);
  return out;
}
