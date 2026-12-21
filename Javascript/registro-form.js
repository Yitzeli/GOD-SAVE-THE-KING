(function () {
  var intentos = 0;

  function esperar() {
    if (document.getElementById('NombrePj') && document.getElementById('submit_div')) {
      try {
        if (document.getElementById('Grupo')) armarRegistro();
        else if (document.getElementById('pb')) armarExtras();
      } catch (e) { if (window.console) console.log('registro-form:', e); }
      ajustarAlto();
    } else if (intentos++ < 80) {
      setTimeout(esperar, 150);
    }
  }
  esperar();


 
  function ajustarAlto() {
    var marco = window.frameElement;
    var form = $('miFormulario');
    if (!marco || !form) return;
    function medir() {
      try {
        var h = Math.ceil(form.getBoundingClientRect().bottom + (window.pageYOffset || 0)) + 24;
        if (h > 80 && marco.offsetParent !== null) marco.style.height = h + 'px';
      } catch (e) {}
    }
    medir();
    if (window.ResizeObserver) new ResizeObserver(medir).observe(form);
    window.addEventListener('resize', medir);
    [400, 1200, 2500, 5000].forEach(function (t) { setTimeout(medir, t); });
  }

  function $(id) { return document.getElementById(id); }

  function crear(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function campo(id, o) {
    o = o || {};
    var ctl = $(id);
    var lab = document.querySelector('label[for="' + id + '"]');
    var f = crear('div', 'rf-f');
    var l = crear('label', 'rf-lb');
    l.setAttribute('for', id);
    l.textContent = o.label || (lab ? lab.textContent : id);
    f.appendChild(l);
    if (o.placeholder != null && ctl.tagName === 'INPUT') ctl.placeholder = o.placeholder;
    f.appendChild(ctl);
    if (o.hint) f.appendChild(crear('p', 'rf-hp', o.hint));
    return f;
  }

  function ocultarViejo() {
    var fs = document.querySelectorAll('#form_inner_placeholder > fieldset');
    for (var i = 0; i < fs.length; i++) fs[i].className += ' rf-viejo';
  }

  function armarRegistro() {
    var host = $('form_inner_placeholder');
    var rf = crear('div', 'rf');

    rf.appendChild(crear('div', 'rf-tit', 'Personaje'));
    var g = crear('div', 'rf-g');
    g.appendChild(campo('Perfil', { label: 'URL de perfil*', hint: 'Termina en /u y tu número de usuario.' }));
    g.appendChild(campo('Faceclaim', { label: 'Faceclaim*', hint: 'Revisá antes en el <a href="/h12-registro-unico" target="_blank">listado</a> que no esté ocupado ni reservado.' }));
    g.appendChild(campo('Nombre', { label: 'Nombre*' }));
    g.appendChild(campo('Apellido', { label: 'Apellido*' }));
    g.appendChild(campo('NombrePj', { label: 'Nombre del personaje*', placeholder: 'Se arma con Nombre + Apellido', hint: 'Se completa solo. Editalo si lleva inicial o segundo nombre.' }));
    g.appendChild(campo('Apellido2', { label: 'Pjs con el apellido', placeholder: 'Cantidad', hint: 'Personajes activos en la familia. Opcional.' }));
    rf.appendChild(g);

    rf.appendChild(crear('div', 'rf-tit', 'Grupo y rango'));
    var chips = crear('div', 'rf-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'Grupo');
    var sel = $('Grupo');
    chips.appendChild(sel);
    rf.appendChild(chips);
    var botones = [];
    for (var i = 0; i < sel.options.length; i++) {
      if (!sel.options[i].value) continue;
      (function (v) {
        var b = crear('button', 'rf-chip');
        b.type = 'button';
        b.textContent = v;
        b.setAttribute('aria-pressed', 'false');
        b.onclick = function () {
          sel.value = v;
          if (document.createEvent) { var ev = document.createEvent('HTMLEvents'); ev.initEvent('change', true, false); sel.dispatchEvent(ev); }
          marcar();
        };
        chips.insertBefore(b, sel);
        botones.push(b);
      })(sel.options[i].value);
    }
    function marcar() {
      for (var k = 0; k < botones.length; k++)
        botones[k].setAttribute('aria-pressed', botones[k].textContent === sel.value ? 'true' : 'false');
    }

    var cr = crear('div', 'rf-centro');
    var rango = campo('Rango', { label: 'Rango*', placeholder: 'Ocupación o empleo, en pocas palabras', hint: 'Es lo que aparece junto a tu personaje en el listado. El rango completo va en el perfil.' });
    cr.appendChild(rango);
    rf.appendChild(cr);

    host.appendChild(rf);
    ocultarViejo();
    rf.appendChild($('submit_div'));
    var enviar = document.querySelector('#submit_div input[type="submit"]');
    if (enviar) enviar.value = 'Enviar registro';

    var tocado = false, nombre = $('Nombre'), ape = $('Apellido'), pj = $('NombrePj');
    pj.addEventListener('input', function (e) { if (e.isTrusted !== false) tocado = true; });
    function sync() {
      if (tocado) return;
      pj.value = (nombre.value + ' ' + ape.value).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    }
    nombre.addEventListener('input', sync);
    ape.addEventListener('input', sync);
    var form = $('miFormulario');
    form.addEventListener('reset', function () { tocado = false; setTimeout(marcar, 0); });
    marcar();
  }

  function armarExtras() {
    var host = $('form_inner_placeholder');
    var form = $('miFormulario');
    var rf = crear('div', 'rf');
    var t = crear('div', 'rf-tarjetas');

    var c1 = crear('div', 'rf-card');
    c1.appendChild(crear('h3', null, 'Reservar un faceclaim'));
    c1.appendChild(crear('p', 'rf-hp', 'Para guardarlo mientras armás el personaje.'));
    var k1 = crear('div', 'rf-campos');
    k1.appendChild(campo('NombrePj', { label: 'Tu personaje*', placeholder: 'Nombre del personaje que reserva' }));
    k1.appendChild(campo('Perfil', { label: 'URL de perfil*' }));
    k1.appendChild(campo('pb', { label: 'Faceclaim a reservar*' }));
    k1.appendChild(campo('Busqurl', { label: 'Búsqueda o ficha', placeholder: 'Opcional: enlace si es para una búsqueda' }));
    c1.appendChild(k1);
    var a1 = crear('div', 'rf-acc');
    var r1 = crear('button', 'rf-bt', 'Resetear'); r1.type = 'button';
    a1.appendChild(r1);
    c1.appendChild(a1);

    var c2 = crear('div', 'rf-card');
    c2.appendChild(crear('h3', null, 'Faceclaim de un PNJ'));
    c2.appendChild(crear('p', 'rf-hp', 'Solo se registra el faceclaim del personaje no jugador.'));
    var k2 = crear('div', 'rf-campos');
    k2.appendChild(campo('pbpnj', { label: 'Faceclaim*' }));
    k2.appendChild(campo('nompnj', { label: 'Nombre del PNJ*', placeholder: 'Nombre on-rol' }));
    k2.appendChild(campo('exppnj', { label: 'URL del expediente*', placeholder: 'https://godsavetheking.foroactivo.com/t1' }));
    c2.appendChild(k2);
    var a2 = crear('div', 'rf-acc');
    var r2 = crear('button', 'rf-bt', 'Resetear'); r2.type = 'button';
    a2.appendChild(r2);
    c2.appendChild(a2);

    t.appendChild(c1); t.appendChild(c2);
    rf.appendChild(t);
    host.appendChild(rf);
    ocultarViejo();

    var envio = document.querySelector('#submit_div input[type="submit"]');
    var envio2 = envio.cloneNode(true);
    envio.value = 'Reservar'; envio.className = 'rf-bt rf-ok'; envio.setAttribute('data-modo', 'reserva');
    envio2.value = 'Registrar PNJ'; envio2.className = 'rf-bt rf-ok'; envio2.setAttribute('data-modo', 'pnj');
    envio2.setAttribute('onclick', 'procesarFormulario()');
    a1.appendChild(envio); a2.appendChild(envio2);
    var sd = $('submit_div'); if (sd && sd.parentNode) sd.parentNode.removeChild(sd);

    function limpiar(ids) { for (var i = 0; i < ids.length; i++) $(ids[i]).value = ''; }
    r1.onclick = function () { limpiar(['NombrePj', 'Perfil', 'pb', 'Busqurl']); };
    r2.onclick = function () { limpiar(['pbpnj', 'nompnj', 'exppnj']); };

    function req(ids, on) {
      for (var i = 0; i < ids.length; i++) {
        var e = $(ids[i]);
        if (on) e.setAttribute('required', 'required'); else e.removeAttribute('required');
      }
    }
    var previos = null;
    form.addEventListener('invalid', function () {
      if (previos) { $('NombrePj').value = previos[0]; $('Perfil').value = previos[1]; previos = null; }
    }, true);

    form.addEventListener('click', function (ev) {
      var b = ev.target;
      var modo = b && b.getAttribute && b.getAttribute('data-modo');
      if (!modo) return;
      previos = null;
      if (modo === 'reserva') {
        limpiar(['pbpnj', 'nompnj', 'exppnj']);
        req(['NombrePj', 'Perfil', 'pb'], true);
        req(['pbpnj', 'nompnj', 'exppnj'], false);
      } else {
        previos = [$('NombrePj').value, $('Perfil').value];
        limpiar(['pb', 'Busqurl']);
        $('NombrePj').value = $('nompnj').value;
        $('Perfil').value = $('exppnj').value;
        req(['pbpnj', 'nompnj', 'exppnj'], true);
        req(['pb'], false);
      }
    }, true);
  }
})();
