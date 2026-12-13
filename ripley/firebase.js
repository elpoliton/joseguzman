/* firebase.js — conexión propia de Mi contador Ripley (proyecto de Firebase separado de POLITON).
   La configuración web de Firebase no es secreta: la seguridad la dan las reglas de Firestore.
   Mientras CONFIG.projectId esté vacío, la app funciona solo en el celular. */
(function () {
  'use strict';
  var CONFIG = {
    apiKey: 'AIzaSyAIOuBiOenxFei7NGEecEU_o0xH6TnddO8',
    authDomain: 'contador-ripley.firebaseapp.com',
    projectId: 'contador-ripley',
    storageBucket: 'contador-ripley.firebasestorage.app',
    messagingSenderId: '490499593549',
    appId: '1:490499593549:web:22fe31318a454fdcea1304'
  };
  var V = '10.12.5', BASE = 'https://www.gstatic.com/firebasejs/' + V + '/';
  var listo = null;
  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { ko(new Error('No se pudo cargar ' + src)); }; document.head.appendChild(s); }); }
  function cargar() {
    if (!CONFIG.projectId) return Promise.reject({ code: 'sin-config' });
    if (listo) return listo;
    listo = script(BASE + 'firebase-app-compat.js')
      .then(function () { return Promise.all([script(BASE + 'firebase-auth-compat.js'), script(BASE + 'firebase-firestore-compat.js')]); })
      .then(function () {
        var app = firebase.initializeApp(CONFIG, 'contador-ripley');
        var auth = app.auth(); auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        return { app: app, auth: auth, db: app.firestore(), fb: firebase };
      });
    return listo;
  }
  window.RipleyNube = {
    configurado: function () { return !!CONFIG.projectId; },
    cargar: cargar,
    entrar: function (prov) {
      return cargar().then(function (F) {
        var p;
        if (prov === 'microsoft') { p = new F.fb.auth.OAuthProvider('microsoft.com'); p.setCustomParameters({ prompt: 'select_account' }); }
        else { p = new F.fb.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); }
        return F.auth.signInWithPopup(p).catch(function (e) {
          if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return F.auth.signInWithRedirect(p);
          throw e;
        });
      });
    },
    entrarCorreo: function (m, p) { return cargar().then(function (F) { return F.auth.signInWithEmailAndPassword(m, p); }); },
    crearCuenta: function (m, p) { return cargar().then(function (F) { return F.auth.createUserWithEmailAndPassword(m, p); }); },
    recuperar: function (m) { return cargar().then(function (F) { F.auth.languageCode = 'es'; return F.auth.sendPasswordResetEmail(m); }); },
    salir: function () { return cargar().then(function (F) { return F.auth.signOut(); }); },
    mensajeError: function (e) {
      var c = (e && e.code) || '';
      if (c === 'sin-config') return 'La app todavía no está conectada a su base de datos. Por ahora úsala solo en este celular.';
      if (c === 'auth/unauthorized-domain') return 'Falta autorizar politon.pe en Firebase (Authentication → Configuración → Dominios autorizados).';
      if (c === 'permission-denied' || /permission/i.test(e && e.message)) return 'Firebase rechazó el acceso: revisa las reglas de Firestore.';
      if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return 'Se cerró la ventana antes de terminar.';
      if (c === 'auth/operation-not-allowed') return 'Ese modo de entrada aún no está activado en Firebase (Authentication → Sign-in method).';
      if (c === 'auth/account-exists-with-different-credential') return 'Ese correo ya entró antes con otro botón. Usa el mismo que la primera vez.';
      if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-login-credentials') return 'Correo o contraseña incorrectos. Si es tu primera vez, toca «Crear cuenta nueva».';
      if (c === 'auth/email-already-in-use') return 'Ese correo ya tiene cuenta: toca «Entrar» o «Olvidé mi contraseña».';
      if (c === 'auth/weak-password') return 'La contraseña es muy débil: usa al menos 6 caracteres.';
      if (c === 'auth/invalid-email') return 'Ese correo no es válido.';
      if (c === 'auth/too-many-requests') return 'Demasiados intentos. Espera unos minutos y vuelve a probar.';
      if (c === 'unavailable' || c === 'auth/network-request-failed') return 'Sin conexión. Revisa el internet.';
      return (e && e.message) || 'Error desconocido';
    }
  };
})();
