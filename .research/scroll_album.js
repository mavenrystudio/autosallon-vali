function() {
  return new Promise(function (resolve) {
    var n = 0;
    function step() {
      window.scrollTo(0, document.body.scrollHeight);
      n++;
      if (n >= 24) {
        setTimeout(function () { resolve({ h: document.body.scrollHeight, n: n }); }, 1200);
        return;
      }
      setTimeout(step, 1000);
    }
    step();
  });
}
