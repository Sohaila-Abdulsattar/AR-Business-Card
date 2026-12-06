/* Sohaila's AR business card: a color sphere rises out of the card and the link cards stand up around it.
   Everything here is drawn live on canvases, in the same colors and type as sohailaabdulsattar.com. */

(function () {
  // the website's color circle: pink center, rings out to blue
  var RINGS = [
    [0.00, '#FF1F8E'], [0.06, '#FF4F6A'], [0.12, '#FF8A2A'], [0.18, '#FFBE1A'],
    [0.24, '#A8D83A'], [0.30, '#2ED3A0'], [0.36, '#00C2F0']
  ];
  var INK = '#E9E7E2';      // letter color the circle fades into, as on the site
  var CARD = '#141414';
  var FONT = '"Inter Tight", system-ui, sans-serif';
  var fontsReady = (document.fonts && document.fonts.load)
    ? Promise.all([
        document.fonts.load('600 150px "Inter Tight"'),
        document.fonts.load('500 64px "Inter Tight"')
      ]).catch(function () {})
    : Promise.resolve();

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // text with the site's tight letter spacing, also where ctx.letterSpacing is missing
  function spaced(ctx, text, x, y, em) {
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = em + 'px';
      ctx.fillText(text, x, y);
      ctx.letterSpacing = '0px';
      return;
    }
    for (var i = 0; i < text.length; i++) {
      ctx.fillText(text[i], x, y);
      x += ctx.measureText(text[i]).width + em;
    }
  }
  function spacedWidth(ctx, text, em) {
    return ctx.measureText(text).width + em * (text.length - 1);
  }

  function setMap(el, canvas) {
    var tex = new THREE.CanvasTexture(canvas);
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace; else tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    var apply = function () {
      var mesh = el.getObject3D('mesh');
      if (!mesh) return;
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
    };
    if (el.getObject3D('mesh')) apply(); else el.addEventListener('object3dset', apply);
    return tex;
  }

  /* keep an entity square to the screen, so it reads cleanly from any angle */
  AFRAME.registerComponent('face-camera', {
    init: function () { this.q = new THREE.Quaternion(); this.p = new THREE.Quaternion(); },
    tick: function () {
      var cam = this.el.sceneEl.camera, o = this.el.object3D;
      if (!cam || !o.parent) return;
      cam.getWorldQuaternion(this.q);
      o.parent.getWorldQuaternion(this.p);
      o.quaternion.copy(this.p.invert().multiply(this.q));
    }
  });

  /* a card whose big word has the site's color circle drifting through it */
  AFRAME.registerComponent('spot-card', {
    schema: {
      lead: { type: 'string' },
      word: { type: 'string' },
      foot: { type: 'string', default: '' },
      arrow: { type: 'boolean', default: true },
      phase: { type: 'number', default: 0 }
    },
    init: function () {
      var self = this;
      this.W = 864; this.H = 494;          // 1080 x 618 card at 0.8, enough detail without slowing phones down
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.W; this.canvas.height = this.H;
      this.ctx = this.canvas.getContext('2d');
      this.tex = setMap(this.el, this.canvas);
      this.last = 0;
      this.ready = false;
      fontsReady.then(function () { self.ready = true; self.draw(0); });
      this.draw(0);
    },
    tick: function (t) {
      if (!this.ready || t - this.last < 40) return;   // about 25 frames a second is plenty for a slow drift
      this.last = t;
      this.draw(t / 1000);
    },
    draw: function (time) {
      var d = this.data, ctx = this.ctx, W = this.W, H = this.H, k = W / 1080;
      ctx.clearRect(0, 0, W, H);
      roundRect(ctx, 0, 0, W, H, 34 * k);
      ctx.fillStyle = CARD;
      ctx.fill();

      var lead = 62 * k, big = 150 * k, foot = 34 * k, padX = 64 * k;
      var blockH = lead * 1.05 + big * 0.95 + (d.foot ? 44 * k + foot : 0);
      var top = (H - blockH) / 2;

      ctx.textBaseline = 'alphabetic';
      ctx.font = '500 ' + lead + 'px ' + FONT;
      ctx.fillStyle = 'rgba(242,242,240,0.82)';
      var leadBase = top + lead * 0.82;
      spaced(ctx, d.lead, padX, leadBase, -0.04 * lead);

      ctx.font = '600 ' + big + 'px ' + FONT;
      var wordW = spacedWidth(ctx, d.word, -0.055 * big);
      var wordTop = top + lead * 1.05;
      var wordBase = wordTop + big * 0.78;

      // the color circle wanders through the word on a slow loop
      var p = d.phase;
      // short words (CV): the circle swings a bit past each side of the word, at about the same pace as on the
      // longer words, so the word is sometimes part white and sometimes all color, but never all white
      var swing = wordW < big * 2.8 ? big * 1.5 : wordW * 0.48;
      var cx = padX + wordW * 0.5 + swing * Math.sin(time * 0.95 + p);
      var cy = wordTop + big * (0.45 + 0.35 * Math.sin(time * 1.6 + p * 1.3));
      var R = big * 2.6;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      RINGS.forEach(function (s) { g.addColorStop(s[0], s[1]); });
      g.addColorStop(0.56, INK);
      g.addColorStop(1, INK);
      ctx.fillStyle = g;
      spaced(ctx, d.word, padX, wordBase, -0.055 * big);

      if (d.arrow) {
        var r = 52 * k, ax = padX + wordW + 34 * k + r, ay = wordTop + big * 0.5;
        ctx.lineWidth = 2.5 * k;
        ctx.strokeStyle = 'rgba(242,242,240,0.45)';
        ctx.beginPath(); ctx.arc(ax, ay, r, 0, Math.PI * 2); ctx.stroke();
        var a = 17 * k;
        ctx.lineWidth = 4 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = '#F2F2F0';
        ctx.beginPath();
        ctx.moveTo(ax - a, ay + a); ctx.lineTo(ax + a, ay - a);
        ctx.moveTo(ax - a * 0.35, ay - a); ctx.lineTo(ax + a, ay - a); ctx.lineTo(ax + a, ay + a * 0.35);
        ctx.stroke();
      }

      if (d.foot) {
        ctx.font = '500 ' + foot + 'px ' + FONT;
        ctx.fillStyle = 'rgba(242,242,240,0.75)';
        spaced(ctx, d.foot, padX, top + blockH - foot * 0.2, -0.02 * foot);
      }
      this.tex.needsUpdate = true;
    }
  });


  /* Taps: phones don't send a "hover" before a tap, so A-Frame's mouse cursor often misses.
     Instead, on every tap, cast a ray from the exact point that was touched and click the card it hits. */
  AFRAME.registerComponent('tap-select', {
    init: function () {
      var scene = this.el, ray = new THREE.Raycaster(), pt = new THREE.Vector2(), start = null;
      function down(e) { start = { x: e.clientX, y: e.clientY, t: Date.now() }; }
      function up(e) {
        if (!start) return;
        var moved = Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y);
        var long = Date.now() - start.t > 700;
        start = null;
        if (moved > 24 || long) return;           // a drag or a long press, not a tap
        var cam = scene.camera, canvas = scene.canvas;
        if (!cam || !canvas) return;
        var r = canvas.getBoundingClientRect();
        pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        // AR.js writes the camera's projection itself and never updates its inverse, which rays depend on
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
        cam.updateMatrixWorld(true);
        ray.setFromCamera(pt, cam);
        var meshes = [];
        scene.querySelectorAll('.clickable').forEach(function (el) {
          if (el.object3D.visible) { var m = el.getObject3D('mesh'); if (m) meshes.push(m); }
        });
        var hit = ray.intersectObjects(meshes, false)[0];
        if (!hit) return;
        var el = hit.object.el;
        if (el) el.emit('tap-card');
      }
      window.addEventListener('pointerdown', down, { passive: true });
      window.addEventListener('pointerup', up, { passive: true });
    }
  });

  /* tap a card: a ring in the site's colors runs around its edge, then the link opens in this tab, the same way the original card did.
     (Opening new tabs left this page running in the background with the camera still on, and the next visit got a white screen.) */
  AFRAME.registerComponent('flip-link', {
    schema: { href: { type: 'string' } },
    init: function () {
      var el = this.el, href = this.data.href, busy = false;
      var CW = 2, CH = 1.143, PAD = 0.08, S = 500;               // card size in meters, room for the glow, pixels per meter
      var W = Math.round((CW + PAD * 2) * S), H = Math.round((CH + PAD * 2) * S);
      var x0 = PAD * S, y0 = PAD * S, w = CW * S, h = CH * S, r = (34 / 1080) * CW * S;
      var len = 2 * (w + h) - 8 * r + 2 * Math.PI * r;           // length of the card's rounded outline
      var canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext('2d');
      var ring = document.createElement('a-plane');
      ring.setAttribute('width', CW + PAD * 2);
      ring.setAttribute('height', CH + PAD * 2);
      ring.setAttribute('position', '0 0 0.004');
      ring.setAttribute('material', 'shader: flat; transparent: true; depthWrite: false; side: double');
      ring.setAttribute('visible', false);
      el.appendChild(ring);
      var tex = null;
      ring.addEventListener('loaded', function () { tex = setMap(ring, canvas); });

      function colors(spin) {
        var g;
        if (ctx.createConicGradient) {
          g = ctx.createConicGradient(spin, W / 2, H / 2);
          var stops = ['#FF1F8E', '#FF8A2A', '#FFBE1A', '#A8D83A', '#2ED3A0', '#00C2F0', '#FF1F8E'];
          stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); });
        } else {
          g = ctx.createLinearGradient(0, 0, W, H);
          RINGS.forEach(function (s) { g.addColorStop(s[0] / 0.36, s[1]); });
        }
        return g;
      }
      function draw(p, spin) {                                   // p: how much of the outline is lit, 0 to 1
        ctx.clearRect(0, 0, W, H);
        ctx.setLineDash([len * p, len]);
        roundRect(ctx, x0, y0, w, h, r);
        var g = colors(spin);
        ctx.lineCap = 'round';
        ctx.strokeStyle = g;
        if ('filter' in ctx) {                                   // soft glow in the same colors underneath
          ctx.filter = 'blur(10px)';
          ctx.lineWidth = 22;
          ctx.globalAlpha = 0.8;
          ctx.stroke();
          ctx.filter = 'none';
          ctx.globalAlpha = 1;
        }
        ctx.lineWidth = 12;
        ctx.stroke();
        if (tex) tex.needsUpdate = true;
      }
      function hide() { ring.setAttribute('visible', false); busy = false; }
      window.addEventListener('pageshow', hide);                 // coming back with the back button: clear the ring

      el.addEventListener('tap-card', function () {
        if (busy) return;
        busy = true;
        ring.setAttribute('visible', true);
        var start = performance.now(), TRACE = 650;
        (function frame(now) {
          var t = (now - start) / TRACE;
          var u = Math.min(t, 1), p = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; // ease in and out
          draw(p, (now - start) / 260);
          if (busy && now - start < 1400) requestAnimationFrame(frame);
        })(start);
        setTimeout(function () { window.location.href = href; }, 850);
        setTimeout(function () { if (busy) hide(); }, 2500);
      });
    }
  });

  /* the first time the card is found, play the entrance: sphere rises, cards fan out one by one */
  AFRAME.registerComponent('reveal-on-found', {
    init: function () {
      var played = false, scene = this.el.sceneEl;
      var play = function () {
        if (played) return;
        played = true;
        scene.querySelectorAll('[data-reveal]').forEach(function (n) { n.emit('reveal', null, false); });
      };
      this.el.addEventListener('markerFound', play);
      this.el.addEventListener('reveal-now', play);
    }
  });



})();
