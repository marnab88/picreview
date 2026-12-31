/* Picreview component runtime.
 * Renders the compiled design components (templates + logic) into the page,
 * keeps state, and patches the DOM in place on every update so inputs keep
 * focus and CSS animations only restart when their class changes.
 */
(function () {
  'use strict';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var REG = {};
  var helmetDone = {};
  var EVENTS = { onclick: 'click', oninput: 'input', onchange: 'change', onsubmit: 'submit', onmouseenter: 'mouseenter', onmouseleave: 'mouseleave', onkeydown: 'keydown', onkeyup: 'keyup', onfocus: 'focus', onblur: 'blur', onscroll: 'scroll' };
  var HOLE = /\{\{\s*([\w$.]+)\s*\}\}/g;
  var ONE_HOLE = /^\{\{\s*([\w$.]+)\s*\}\}$/;

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (u) {
    var next = typeof u === 'function' ? u(this.state, this.props) : u;
    if (!next) return;
    var s = {}, k;
    for (k in this.state) s[k] = this.state[k];
    for (k in next) s[k] = next[k];
    this.state = s;
    schedule(this);
  };
  DCLogic.prototype.forceUpdate = function () { schedule(this); };
  DCLogic.prototype.renderVals = function () { return {}; };

  var queue = [], queued = false;
  function schedule(inst) {
    if (inst.__dead || !inst.__host) return;
    if (queue.indexOf(inst) < 0) queue.push(inst);
    if (!queued) { queued = true; Promise.resolve().then(flush); }
  }
  function flush() {
    queued = false;
    var q = queue; queue = [];
    for (var i = 0; i < q.length; i++) if (!q[i].__dead) renderInstance(q[i]);
  }

  function lookup(path, scope) {
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function value(str, scope) {
    var m = ONE_HOLE.exec(str);
    if (m) return lookup(m[1], scope);
    return str.replace(HOLE, function (_, p) { var v = lookup(p, scope); return v == null ? '' : String(v); });
  }
  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  function register(name, def) {
    def.Cls = new Function('DCLogic', def.code + '\n;return Component;')(DCLogic);
    REG[name] = def;
  }

  function injectHelmet(name) {
    if (helmetDone[name]) return;
    helmetDone[name] = true;
    var def = REG[name];
    (def.links || []).forEach(function (href) {
      if (document.querySelector('link[href="' + href.replace(/"/g, '\\"') + '"]')) return;
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
    });
    if (def.css) { var st = document.createElement('style'); st.setAttribute('data-pr', name); st.textContent = def.css; document.head.appendChild(st); }
  }

  /* ---------- build fresh DOM from template ---------- */
  function build(nodes, scope, inSvg, out) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (typeof n === 'string') { var t = value(n, scope); out.push(document.createTextNode(t == null ? '' : String(t))); continue; }
      var tag = n[0], attrs = n[1], kids = n[2];
      if (tag === 'sc-for') {
        var list = value(attrs.list || '', scope), as = attrs.as || 'item';
        if (list && list.length) for (var j = 0; j < list.length; j++) {
          var s2 = Object.create(scope); s2[as] = list[j]; s2[as + 'Index'] = j;
          build(kids, s2, inSvg, out);
        }
        continue;
      }
      if (tag === 'sc-if') { if (value(attrs.value || '', scope)) build(kids, scope, inSvg, out); continue; }
      if (tag === 'helmet') continue;
      if (tag === 'dc-import') {
        var el = document.createElement('dc-import');
        var props = {};
        for (var a in attrs) {
          if (a === 'name' || a.indexOf('hint-') === 0) continue;
          props[camel(a)] = value(attrs[a], scope);
        }
        el.__dcName = attrs.name; el.__dcProps = props;
        el.setAttribute('data-name', attrs.name);
        el.style.display = 'block';
        out.push(el); continue;
      }
      var svg = inSvg || tag === 'svg';
      var e = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
      e.__ev = {};
      for (var k in attrs) {
        var raw = attrs[k], lk = k.toLowerCase();
        if (lk.indexOf('hint-') === 0) continue;
        if (EVENTS[lk]) { var fn = value(raw, scope); if (typeof fn === 'function') e.__ev[EVENTS[lk]] = fn; continue; }
        var v = value(raw, scope);
        if ((lk === 'value' || lk === 'checked') && !svg) { e['__' + lk] = v; if (lk === 'value') { e.setAttribute('value', v == null ? '' : String(v)); } else if (v) e.setAttribute('checked', ''); continue; }
        if (v === false || v == null) continue;
        e.setAttribute(k, v === true ? '' : String(v));
      }
      var childOut = [];
      build(kids, scope, svg && tag !== 'foreignObject', childOut);
      for (var c = 0; c < childOut.length; c++) e.appendChild(childOut[c]);
      out.push(e);
    }
    return out;
  }

  /* ---------- patch live DOM to match fresh ---------- */
  function handlerFor(type) { return function (ev) { var f = this.__ev && this.__ev[type]; if (f) return f(ev); }; }
  function syncEvents(live, fresh) {
    var want = fresh.__ev || {};
    live.__ev = want;
    live.__bound = live.__bound || {};
    for (var t in want) if (!live.__bound[t]) { live.addEventListener(t, handlerFor(t)); live.__bound[t] = true; }
  }
  function syncAttrs(live, fresh) {
    var i, a;
    for (i = live.attributes.length - 1; i >= 0; i--) { a = live.attributes[i].name; if (!fresh.hasAttribute(a)) live.removeAttribute(a); }
    for (i = 0; i < fresh.attributes.length; i++) { a = fresh.attributes[i]; if (live.getAttribute(a.name) !== a.value) live.setAttribute(a.name, a.value); }
    if ('__value' in fresh) { var nv = fresh.__value == null ? '' : String(fresh.__value); if (live.value !== nv) live.value = nv; }
    if ('__checked' in fresh) live.checked = !!fresh.__checked;
  }
  function same(a, b) {
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType === 3) return true;
    if (a.nodeName !== b.nodeName) return false;
    if (a.nodeName === 'DC-IMPORT') return a.__dcName === b.__dcName;
    return true;
  }
  function unmountTree(node) {
    if (node.nodeType !== 1) return;
    if (node.__inst) destroy(node.__inst);
    var kids = node.querySelectorAll ? node.querySelectorAll('dc-import') : [];
    for (var i = 0; i < kids.length; i++) if (kids[i].__inst) destroy(kids[i].__inst);
  }
  function destroy(inst) {
    if (inst.__dead) return;
    inst.__dead = true;
    try { if (inst.componentWillUnmount) inst.componentWillUnmount(); } catch (e) { console.error(e); }
  }
  function patchChildren(parent, freshList) {
    var live = Array.prototype.slice.call(parent.childNodes);
    var mounts = [];
    for (var i = 0; i < freshList.length; i++) {
      var f = freshList[i], l = live[i];
      if (l && same(l, f)) {
        if (l.nodeType === 3) { if (l.nodeValue !== f.nodeValue) l.nodeValue = f.nodeValue; }
        else if (l.nodeName === 'DC-IMPORT') { l.__dcProps = f.__dcProps; if (l.__inst) { l.__inst.props = withDefaults(l.__dcName, f.__dcProps); schedule(l.__inst); } }
        else { syncAttrs(l, f); syncEvents(l, f); patchChildren(l, Array.prototype.slice.call(f.childNodes)); }
      } else {
        var node = adopt(f, mounts);
        if (l) { unmountTree(l); parent.replaceChild(node, l); } else parent.appendChild(node);
      }
    }
    for (var j = freshList.length; j < live.length; j++) { unmountTree(live[j]); parent.removeChild(live[j]); }
    for (var m = 0; m < mounts.length; m++) mountInto(mounts[m], mounts[m].__dcName, mounts[m].__dcProps);
  }
  function adopt(f, mounts) {
    // fresh nodes are inserted as-is; wire up their events and pending child components
    if (f.nodeType === 1) {
      if (f.nodeName === 'DC-IMPORT') { mounts.push(f); return f; }
      if (f.__ev) { var ev = f.__ev; f.__ev = {}; syncEvents(f, { __ev: ev }); }
      if ('__value' in f) f.value = f.__value == null ? '' : String(f.__value);
      if ('__checked' in f) f.checked = !!f.__checked;
      for (var i = 0; i < f.childNodes.length; i++) adopt(f.childNodes[i], mounts);
    }
    return f;
  }

  function withDefaults(name, props) {
    var d = (REG[name] && REG[name].defaults) || {}, p = {}, k;
    for (k in d) p[k] = d[k];
    for (k in props || {}) if (props[k] !== undefined) p[k] = props[k];
    return p;
  }
  function renderInstance(inst) {
    var def = REG[inst.__name], vals;
    try { vals = inst.renderVals() || {}; } catch (e) { console.error('[' + inst.__name + '] render failed', e); return; }
    var fresh = build(def.tree, vals, false, []);
    patchChildren(inst.__host, fresh);
  }
  function mountInto(host, name, props) {
    var def = REG[name];
    if (!def) { console.warn('Missing component', name); return null; }
    injectHelmet(name);
    var inst = new def.Cls(withDefaults(name, props));
    inst.__name = name; inst.__host = host; host.__inst = inst;
    renderInstance(inst);
    if (inst.componentDidMount) { try { inst.componentDidMount(); } catch (e) { console.error(e); } }
    return inst;
  }

  window.PR = {
    register: register,
    mount: function (el, name, props) {
      el.innerHTML = '';
      var inst = mountInto(el, name, props || {});
      if (!inst) return inst;
      // remember the visitor's language across pages (and share it with Revo)
      if (inst.state && 'lang' in inst.state) {
        var saved = null; try { saved = localStorage.getItem('pr-lang'); } catch (e) {}
        if (saved && saved !== inst.state.lang && /^(en|hi|or)$/.test(saved)) inst.setState({ lang: saved });
        var base = inst.setState;
        inst.setState = function (u) {
          base.call(this, u);
          var l = this.state.lang;
          if (l) { try { localStorage.setItem('pr-lang', l); } catch (e) {} document.documentElement.lang = l === 'or' ? 'or' : l === 'hi' ? 'hi' : 'en'; }
        };
        if (saved) document.documentElement.lang = saved;
      }
      // content is drawn by script, so jump to #section links once it exists
      if (location.hash.length > 1) setTimeout(function () {
        var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (t) t.scrollIntoView();
      }, 120);
      return inst;
    },
    DCLogic: DCLogic
  };
})();
