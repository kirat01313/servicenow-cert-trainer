(function () {
  "use strict";

  var LS = window.localStorage;
  var CERTS = {
    csa: { code: "CSA", name: "Certified System Administrator", tag: "ZURICH · 60 Q · 90 MIN" },
    cad: { code: "CAD", name: "Certified Application Developer", tag: "APP DEV · 60 Q · 90 MIN" },
  };
  var CERT = CERTS[safeGet("trainer-cert")] ? safeGet("trainer-cert") : "csa";
  var ACCESS = [];
  /* chaves locais de cada certificação: o CSA mantém as antigas */
  function certKeys(c) {
    var p = c === "csa" ? "csa2" : c + "2";
    return [p, p + "-labs", p + "-ex-doc"];
  }
  function allCertKeys() {
    return Object.keys(CERTS).reduce(function (a, c) {
      return a.concat(certKeys(c));
    }, []);
  }
  var cfg = window.APP_CONFIG || {};
  var gate = document.getElementById("gate");
  var lang = safeGet("csa2-lang") === "en" ? "en" : "pt";
  var sb = null;
  var mode = "signin";
  var currentEmail = "";
  var isAdmin = false;
  var armedDelete = false;
  var notice = "";

  var TXT = {
    pt: {
      title: "Treino CSA",
      tagline: "Prepara o exame Certified System Administrator da ServiceNow com revisões espaçadas, simulados e labs.",
      signin: "Entrar",
      signup: "Criar conta",
      email: "Email",
      password: "Palavra-passe",
      passwordNew: "Palavra-passe (mínimo 8 caracteres)",
      code: "Código de acesso",
      codeHelp: "O código que recebeste da tua turma ou formação.",
      forgot: "Esqueci-me da palavra-passe",
      sendReset: "Enviar link para mudar a palavra-passe",
      back: "Voltar",
      newPassword: "Nova palavra-passe",
      savePassword: "Guardar palavra-passe",
      unlockTitle: "Desbloquear o acesso",
      unlockText: "A tua conta ainda não tem acesso às questões. Escreve o código de acesso da tua turma.",
      unlock: "Desbloquear",
      paidSoon: "Não tens código? Em breve vai haver acesso pago para quem não é de uma turma.",
      signout: "Sair",
      loading: "A carregar as questões…",
      checkEmail: "Enviámos um email de confirmação. Abre o link e volta a entrar aqui.",
      resetSent: "Se o email tiver conta, vais receber um link para mudar a palavra-passe.",
      passwordSaved: "Palavra-passe guardada.",
      badCode: "Este código não é válido ou já expirou.",
      badLogin: "Email ou palavra-passe errados.",
      shortPassword: "A palavra-passe precisa de pelo menos 8 caracteres.",
      notConfirmed: "Ainda não confirmaste o email. Procura o email de confirmação.",
      genericError: "Algo correu mal. Tenta outra vez.",
      noConfig: "A aplicação não está configurada: falta o ficheiro js/config.js.",
      loadError: "Não consegui carregar as questões. Recarrega a página.",
      emptyContent: "As questões ainda não foram carregadas para esta certificação.",
      confirmPassword: "Confirmar a palavra-passe",
      mismatch: "As palavras-passe não coincidem.",
      showPassword: "Mostrar a palavra-passe",
      hidePassword: "Esconder a palavra-passe",
      kicker: "ServiceNow · Certified System Administrator",
      headline: "Passa no CSA com método.",
      sub: "Revisões espaçadas, simulados como o exame real e labs para a tua PDI. O progresso fica guardado na tua conta.",
      f1: "441 questões organizadas pelos 6 domínios do blueprint",
      f2: "Simulados de 60 questões em 90 minutos",
      f3: "73 labs passo a passo para a tua PDI",
      f4: "Índice de confiança e plano até ao dia do exame",
      foot: "Projeto de estudo. Não é afiliado à ServiceNow.",
      signinTitle: "Bem-vindo de volta",
      signinSub: "Entra para continuar o teu estudo.",
      signupTitle: "Criar conta",
      signupSub: "Precisas do código de acesso da tua turma.",
      forgotTitle: "Recuperar a palavra-passe",
      forgotSub: "Enviamos-te um link para escolheres uma nova.",
      recoverTitle: "Nova palavra-passe",
      recoverSub: "Escolhe uma palavra-passe com pelo menos 8 caracteres.",
      noAccount: "Ainda não tens conta?",
      haveAccount: "Já tens conta?",
      account: "Conta",
      admin: "Administração",
      changePassword: "Mudar a palavra-passe",
      privacy: "Privacidade e sobre a app",
      accountPage: "Conta e perfil",
      news: "Notas de atualização",
      passwordChanged: "Palavra-passe mudada.",
      close: "Fechar",
      cancel: "Cancelar",
      certsTitle: "Certificações",
      current: "A estudar",
      soon: "Em breve",
      moreCerts: "Mais certificações ServiceNow a caminho.",
      noAccess: "Sem acesso",
      open: "Abrir",
      switchTo: "Mudar para o ",
      bar: "Estás no Treino CSA",
      privacyHtml:
        "<h3>O que guardamos</h3><ul><li>O teu <b>email</b>, para entrares.</li><li>O teu <b>progresso de estudo</b>: respostas, sessões, simulados, flashcards, datas e definições.</li><li>As tuas <b>notas da turma</b>: o texto que publicas numa questão, com o teu nome do ranking.</li><li>Para o <b>ranking global</b> (entras sozinho quando respondes à primeira questão): o nome que aparece aos colegas e as tuas estatísticas (índice, prontidão, cobertura, acerto por domínio, simulados, dias seguidos e atividade dos últimos 14 dias).</li></ul>" +
        "<h3>Quem vê</h3><ul><li>O teu progresso: tu e os administradores da turma, que veem as estatísticas de estudo de cada aluno na página «Turma» para acompanharem a turma. Os colegas veem nessa página só números gerais (médias e totais de todos os alunos juntos), nunca o teu progresso.</li><li>As notas da turma: todos os colegas com acesso à mesma certificação, com o teu nome do ranking. Podes editar ou apagar as tuas.</li><li>O ranking global e o teu perfil: os colegas com acesso à mesma certificação. O teu email nunca aparece.</li><li>Se te esconderes do ranking, só os administradores continuam a ver a tua linha.</li><li>O administrador vê também quantas contas usaram cada código.</li></ul>" +
        "<h3>Os teus direitos</h3><ul><li>Na página <b>Conta e perfil</b> podes mudar o nome do ranking, esconder-te, exportar o progresso e apagar a conta.</li><li>Apagar a conta apaga o progresso, o acesso, o lugar no ranking e as tuas notas da turma. Não dá para desfazer.</li></ul>" +
        "<h3>Sobre a app</h3><p>Projeto de estudo feito por um aluno do UpSkill (IPCA) para preparar os exames ServiceNow CSA e CAD. Não é afiliado à ServiceNow. As questões vêm dos bancos partilhados na formação e de um site público de prática (marcadas ExamBase); as notas baseiam-se na documentação oficial da ServiceNow; os excertos do guia do curso só aparecem a quem tem acesso.</p>",
      deleteAccount: "Apagar a minha conta",
      deleteConfirm: "Tens a certeza? O progresso, o acesso e o lugar no ranking são apagados e não dá para desfazer. Exporta o progresso antes, se o quiseres guardar.",
      deleteGo: "Apagar mesmo",
      deleteError: "Não consegui apagar a conta. Tenta outra vez.",
    },
    en: {
      title: "CSA Trainer",
      tagline: "Prepare for the ServiceNow Certified System Administrator exam with spaced reviews, practice exams and labs.",
      signin: "Sign in",
      signup: "Create account",
      email: "Email",
      password: "Password",
      passwordNew: "Password (at least 8 characters)",
      code: "Access code",
      codeHelp: "The code you got from your class or training.",
      forgot: "I forgot my password",
      sendReset: "Send a link to change the password",
      back: "Back",
      newPassword: "New password",
      savePassword: "Save password",
      unlockTitle: "Unlock access",
      unlockText: "Your account doesn’t have access to the questions yet. Type your class access code.",
      unlock: "Unlock",
      paidSoon: "No code? Paid access for people outside a class is coming soon.",
      signout: "Sign out",
      loading: "Loading the questions…",
      checkEmail: "We sent you a confirmation email. Open the link and sign in here again.",
      resetSent: "If that email has an account, you’ll get a link to change the password.",
      passwordSaved: "Password saved.",
      badCode: "This code isn’t valid or has expired.",
      badLogin: "Wrong email or password.",
      shortPassword: "The password needs at least 8 characters.",
      notConfirmed: "You haven’t confirmed your email yet. Look for the confirmation email.",
      genericError: "Something went wrong. Try again.",
      noConfig: "The app isn’t configured: the js/config.js file is missing.",
      loadError: "Couldn’t load the questions. Reload the page.",
      emptyContent: "The questions for this certification haven’t been uploaded yet.",
      confirmPassword: "Confirm password",
      mismatch: "The passwords don’t match.",
      showPassword: "Show password",
      hidePassword: "Hide password",
      kicker: "ServiceNow · Certified System Administrator",
      headline: "Pass the CSA with a method.",
      sub: "Spaced reviews, practice exams like the real one and labs for your PDI. Your progress is saved to your account.",
      f1: "441 questions organized by the 6 blueprint domains",
      f2: "Practice exams of 60 questions in 90 minutes",
      f3: "73 step-by-step labs for your PDI",
      f4: "Confidence index and a plan up to exam day",
      foot: "Study project. Not affiliated with ServiceNow.",
      signinTitle: "Welcome back",
      signinSub: "Sign in to carry on studying.",
      signupTitle: "Create account",
      signupSub: "You need your class access code.",
      forgotTitle: "Reset your password",
      forgotSub: "We’ll send you a link to choose a new one.",
      recoverTitle: "New password",
      recoverSub: "Choose a password with at least 8 characters.",
      noAccount: "Don’t have an account?",
      haveAccount: "Already have an account?",
      account: "Account",
      admin: "Admin",
      changePassword: "Change password",
      privacy: "Privacy and about the app",
      accountPage: "Account and profile",
      news: "Release notes",
      passwordChanged: "Password changed.",
      close: "Close",
      cancel: "Cancel",
      certsTitle: "Certifications",
      current: "Studying",
      soon: "Coming soon",
      moreCerts: "More ServiceNow certifications on the way.",
      noAccess: "No access",
      open: "Open",
      switchTo: "Switch to ",
      bar: "You’re in the CSA Trainer",
      privacyHtml:
        "<h3>What we store</h3><ul><li>Your <b>email</b>, so you can sign in.</li><li>Your <b>study progress</b>: answers, sessions, practice exams, flashcards, dates and settings.</li><li>Your <b>class notes</b>: the text you post on a question, with your ranking name.</li><li>For the <b>global ranking</b> (you join by yourself when you answer your first question): the name your classmates see and your stats (index, readiness, coverage, accuracy per domain, practice exams, day streak and the last 14 days of activity).</li></ul>" +
        "<h3>Who sees it</h3><ul><li>Your progress: you and the class admins, who see each student’s study stats on the «Class» page to follow the class. Classmates only see overall numbers there (averages and totals for all students together), never your progress.</li><li>Class notes: every classmate with access to the same certification, with your ranking name. You can edit or delete yours.</li><li>The global ranking and your profile: classmates with access to the same certification. Your email never appears.</li><li>If you hide from the ranking, only the admins still see your row.</li><li>The admin also sees how many accounts used each code.</li></ul>" +
        "<h3>Your rights</h3><ul><li>On the <b>Account and profile</b> page you can change your ranking name, hide, export your progress and delete your account.</li><li>Deleting your account deletes your progress, access, ranking place and your class notes. It can’t be undone.</li></ul>" +
        "<h3>About the app</h3><p>A study project made by an UpSkill (IPCA) student to prepare for the ServiceNow CSA and CAD exams. Not affiliated with ServiceNow. The questions come from the banks shared during the course and from a public practice site (marked ExamBase); the notes are based on the official ServiceNow documentation; the course guide excerpts only show to people with access.</p>",
      deleteAccount: "Delete my account",
      deleteConfirm: "Are you sure? Your progress, access and ranking place are deleted and it can’t be undone. Export your progress first if you want to keep it.",
      deleteGo: "Delete for real",
      deleteError: "Couldn’t delete the account. Try again.",
    },
  };

  var CTXT = {
    cad: {
      pt: {
        title: "Treino CAD",
        tagline: "Prepara o exame Certified Application Developer da ServiceNow com revisões espaçadas, simulados e labs.",
        kicker: "ServiceNow · Certified Application Developer",
        headline: "Passa no CAD com método.",
        f1: "224 questões organizadas pelos 6 domínios do blueprint",
        f3: "30 labs passo a passo para a tua PDI",
        bar: "Estás no Treino CAD",
      },
      en: {
        title: "CAD Trainer",
        tagline: "Prepare for the ServiceNow Certified Application Developer exam with spaced reviews, practice exams and labs.",
        kicker: "ServiceNow · Certified Application Developer",
        headline: "Pass the CAD with a method.",
        f1: "224 questions organized by the 6 blueprint domains",
        f3: "30 step-by-step labs for your PDI",
        bar: "You’re in the CAD Trainer",
      },
    },
  };

  function t(k, lg) {
    var cur = lg || (safeGet("csa2-lang") === "en" ? "en" : "pt");
    var o = CTXT[CERT] && CTXT[CERT][cur];
    return o && o[k] != null ? o[k] : TXT[cur][k];
  }
  function safeGet(k) {
    try {
      return LS.getItem(k);
    } catch (e) {
      return null;
    }
  }
  function safeSet(k, v) {
    try {
      if (v == null) LS.removeItem(k);
      else LS.setItem(k, v);
    } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  (function applyTheme() {
    var th = safeGet("csa2-theme") || "light";
    document.documentElement.dataset.theme = th;
    document.documentElement.lang = lang === "en" ? "en" : "pt-PT";
  })();

  var EMB = {
    csa: '<svg class="emb" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 5.8 5.8v5.1c0 4.1 2.6 7.4 6.2 9 3.6-1.6 6.2-4.9 6.2-9V5.8z"/><circle cx="12" cy="11.4" r="2.1" stroke-width="1.3"/><circle cx="12" cy="11.4" r="3.25" stroke-width="1.35" stroke-dasharray="1.15 1.4" stroke-linecap="butt"/></svg>',
    cad: '<svg class="emb" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 4.5C7.8 4.5 7 5.3 7 6.9v2.5c0 1.3-.6 2.1-1.9 2.6 1.3.5 1.9 1.3 1.9 2.6v2.5c0 1.6.8 2.4 2.5 2.4"/><path d="M14.5 4.5c1.7 0 2.5.8 2.5 2.4v2.5c0 1.3.6 2.1 1.9 2.6-1.3.5-1.9 1.3-1.9 2.6v2.5c0 1.6-.8 2.4-2.5 2.4"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/></svg>',
  };

  /* cor, emblema, nome e favicon da certificação escolhida */
  function applyCert() {
    var c = CERTS[CERT];
    document.documentElement.dataset.cert = CERT;
    document.title = t("title");
    var ic = document.querySelector('link[rel="icon"]');
    if (ic) ic.href = "img/fav-" + CERT + ".svg?v=dev";
    var logo = document.querySelector(".brand .logo");
    if (logo) logo.innerHTML = EMB[CERT];
    var bt = document.querySelector(".brand b");
    if (bt) {
      bt.dataset.pt = t("title", "pt");
      bt.dataset.en = t("title", "en");
      bt.textContent = t("title");
    }
    var sm = document.querySelector(".brand small");
    if (sm) sm.textContent = c.tag;
    var sw = document.getElementById("certSw");
    if (sw) {
      sw.querySelector(".cs-code").innerHTML = EMB[CERT] + c.code;
      sw.querySelector(".cs-name").textContent = c.name;
    }
  }
  applyCert();

  /* faixa no topo do conteúdo: diz sempre em que certificação estás */
  function certBar() {
    var main = document.querySelector(".app-main");
    if (!main) return;
    var old = document.getElementById("certBar");
    if (old) old.remove();
    var other = ACCESS.filter(function (c) {
      return c !== CERT;
    })[0];
    var bar = document.createElement("div");
    bar.className = "certbar";
    bar.id = "certBar";
    bar.setAttribute("role", "note");
    bar.innerHTML =
      '<span class="cb-emb">' + EMB[CERT] + "</span>" +
      '<span class="cb-txt"><b data-pt="' + esc(t("bar", "pt")) + '" data-en="' + esc(t("bar", "en")) + '">' + esc(t("bar")) + "</b>" +
      '<span class="cb-name">' + esc(CERTS[CERT].name) + "</span></span>" +
      (other
        ? '<button class="cb-sw" type="button" data-g="certpick" data-v="' + other + '">' +
          '<span data-pt="' + esc(TXT.pt.switchTo + CERTS[other].code) + '" data-en="' + esc(TXT.en.switchTo + CERTS[other].code) + '">' + esc(t("switchTo") + CERTS[other].code) + "</span>" +
          EMB[other] + "</button>"
        : "");
    main.insertBefore(bar, main.firstChild);
    showBarOnHome();
  }

  /* a faixa só aparece no Hoje (sem hash ou #hoje) */
  function showBarOnHome() {
    var bar = document.getElementById("certBar");
    if (bar) bar.hidden = !/^(#hoje)?$/.test(location.hash);
  }
  window.addEventListener("hashchange", showBarOnHome);

  function pickCert(c) {
    if (!CERTS[c] || c === CERT || ACCESS.indexOf(c) < 0) return;
    safeSet("trainer-cert", c);
    var go = function () {
      location.reload();
    };
    var f = window.CSA_FLUSH ? window.CSA_FLUSH() : null;
    if (f && f.then) {
      f.then(go, go);
      setTimeout(go, 3000);
    } else go();
  }

  var ICONS = {"q": "<path d=\"M4 6.5h16M4 12h16M4 17.5h10\"/>", "clock": "<circle cx=\"12\" cy=\"13\" r=\"7.5\"/><path d=\"M12 9v4l2.5 2M9.5 3h5\"/>", "lab": "<path d=\"M9.5 3.5h5M10.5 3.5v6L5 19a1 1 0 0 0 .9 1.5h12.2A1 1 0 0 0 19 19l-5.5-9.5v-6\"/><path d=\"M7.5 15h9\"/>", "chart": "<path d=\"M4 19h16\"/><path d=\"m5 15 4.5-4.5 3.5 3L19 7\"/>"};
  var EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  function layout(title, sub, inner) {
    gate.innerHTML =
      '<div class="auth">' +
      '<aside class="auth-brand">' +
      '<div class="ab-top"><span class="logo" aria-hidden="true">' + EMB[CERT] + '</span><b>' + esc(t("title")) + "</b></div>" +
      '<div class="ab-mid"><p class="ab-kicker">' + esc(t("kicker")) + "</p><h1>" + esc(t("headline")) + "</h1>" +
      '<p class="ab-sub">' + esc(t("sub")) + "</p>" +
      '<ul class="ab-feats">' +
      [["q", "f1"], ["clock", "f2"], ["lab", "f3"], ["chart", "f4"]]
        .map(function (f) {
          return '<li><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[f[0]] + "</svg></span>" + esc(t(f[1])) + "</li>";
        })
        .join("") +
      "</ul></div>" +
      '<p class="ab-foot">' + esc(t("foot")) + "</p></aside>" +
      '<main class="auth-main"><div class="auth-box">' +
      '<div class="seg langseg ab-lang" role="group" aria-label="Idioma / Language">' +
      '<button data-g="lang" data-v="pt" aria-pressed="' + (lang === "pt") + '">PT</button>' +
      '<button data-g="lang" data-v="en" aria-pressed="' + (lang === "en") + '">EN</button></div>' +
      (title ? "<h2>" + esc(title) + "</h2>" : "") +
      (sub ? '<p class="auth-sub">' + esc(sub) + "</p>" : "") +
      '<p class="gate-msg" role="status"' + (notice ? "" : " hidden") + ">" + esc(notice) + "</p>" +
      inner +
      "</div></main></div>";
    var first = gate.querySelector(".auth-box input");
    if (first) first.focus();
  }

  function field(id, label, type, extra) {
    return (
      '<label class="field" for="' + id + '"><span>' + esc(label) + "</span>" +
      '<input id="' + id + '" type="' + type + '" ' + (extra || "") + " required></label>"
    );
  }

  function passField(id, label, extra) {
    return (
      '<label class="field" for="' + id + '"><span>' + esc(label) + "</span>" +
      '<span class="pw"><input id="' + id + '" type="password" ' + (extra || "") + " required>" +
      '<button type="button" class="eye" data-g="eye" aria-label="' + esc(t("showPassword")) + '" aria-pressed="false">' + EYE + "</button></span></label>"
    );
  }

  function submitBtn(label) {
    return '<button class="btn primary big auth-go" type="submit">' + esc(label) + "</button>";
  }

  function switchLine(text, to, label) {
    return '<p class="auth-switch">' + esc(text) + ' <button class="link" type="button" data-g="mode" data-v="' + to + '">' + esc(label) + "</button></p>";
  }

  function showAuth() {
    gate.hidden = false;
    if (mode === "signin") {
      layout(
        t("signinTitle"),
        t("signinSub"),
        '<form data-g="signin" novalidate>' +
          field("gEmail", t("email"), "email", 'autocomplete="email"') +
          passField("gPass", t("password"), 'autocomplete="current-password"') +
          '<button class="link auth-forgot" type="button" data-g="mode" data-v="forgot">' + esc(t("forgot")) + "</button>" +
          submitBtn(t("signin")) +
          "</form>" +
          switchLine(t("noAccount"), "signup", t("signup"))
      );
    } else if (mode === "signup") {
      layout(
        t("signupTitle"),
        t("signupSub"),
        '<form data-g="signup" novalidate>' +
          field("gEmail", t("email"), "email", 'autocomplete="email"') +
          passField("gPass", t("passwordNew"), 'autocomplete="new-password" minlength="8"') +
          passField("gPass2", t("confirmPassword"), 'autocomplete="new-password" minlength="8"') +
          field("gCode", t("code"), "text", 'autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="UPSKILL-XXXXXX"') +
          '<p class="gate-help">' + esc(t("codeHelp")) + "</p>" +
          submitBtn(t("signup")) +
          "</form>" +
          switchLine(t("haveAccount"), "signin", t("signin"))
      );
    } else if (mode === "forgot") {
      layout(
        t("forgotTitle"),
        t("forgotSub"),
        '<form data-g="forgot" novalidate>' +
          field("gEmail", t("email"), "email", 'autocomplete="email"') +
          submitBtn(t("sendReset")) +
          "</form>" +
          '<p class="auth-switch"><button class="link" type="button" data-g="mode" data-v="signin">← ' + esc(t("back")) + "</button></p>"
      );
    } else if (mode === "recover") {
      layout(
        t("recoverTitle"),
        t("recoverSub"),
        '<form data-g="recover" novalidate>' +
          passField("gPass", t("newPassword"), 'autocomplete="new-password" minlength="8"') +
          passField("gPass2", t("confirmPassword"), 'autocomplete="new-password" minlength="8"') +
          submitBtn(t("savePassword")) +
          "</form>"
      );
    }
  }

  function showUnlock() {
    gate.hidden = false;
    layout(
      t("unlockTitle"),
      t("unlockText"),
      '<form data-g="unlock" novalidate>' +
        field("gCode", t("code"), "text", 'autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="UPSKILL-XXXXXX"') +
        submitBtn(t("unlock")) +
        "</form>" +
        '<p class="gate-help">' + esc(t("paidSoon")) + "</p>" +
        '<p class="auth-switch"><button class="link" type="button" data-g="signout">' + esc(t("signout")) + "</button></p>"
    );
  }

  function showMessage(msg, err) {
    gate.hidden = false;
    notice = msg;
    var detail = err ? String(err.message || err.code || err) : "";
    if (err) console.error(err);
    var others = ACCESS.filter(function (c) {
      return c !== CERT;
    });
    layout(
      "",
      "",
      (detail ? '<p class="gate-detail">' + esc(detail) + "</p>" : "") +
        others
          .map(function (c) {
            return '<p class="auth-switch"><button class="btn" type="button" data-g="certpick" data-v="' + c + '">' + esc(t("switchTo") + CERTS[c].code) + "</button></p>";
          })
          .join("") +
        '<p class="auth-switch"><button class="link" type="button" data-g="signout">' + esc(t("signout")) + "</button></p>"
    );
  }

  function showLoading() {
    gate.hidden = false;
    gate.innerHTML = '<div class="auth-loading"><span class="logo" aria-hidden="true">' + EMB[CERT] + '</span><span class="spin" aria-hidden="true"></span><p>' + esc(t("loading")) + "</p></div>";
  }

  function fail(msg) {
    notice = msg;
    var m = gate.querySelector(".gate-msg");
    if (m) {
      m.textContent = msg;
      m.hidden = false;
      m.classList.add("err");
    }
  }

  function closePops() {
    ["certPop", "userPop"].forEach(function (id) {
      var p = document.getElementById(id);
      if (p) p.hidden = true;
    });
    document.querySelectorAll('[data-g="usermenu"],[data-g="certs"]').forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
    });
  }

  function placePop(pop, btn) {
    var r = btn.getBoundingClientRect();
    pop.style.left = pop.style.right = pop.style.top = pop.style.bottom = "";
    pop.hidden = false;
    var w = pop.offsetWidth;
    var left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
    pop.style.left = left + "px";
    if (r.top > window.innerHeight / 2) pop.style.bottom = window.innerHeight - r.top + 8 + "px";
    else pop.style.top = r.bottom + 8 + "px";
    btn.setAttribute("aria-expanded", "true");
  }

  function openUserMenu(btn) {
    var pop = document.getElementById("userPop");
    if (!pop.hidden) {
      closePops();
      return;
    }
    closePops();
    pop.innerHTML =
      '<p class="mp-head"><span>' + esc(t("account")) + "</span><b>" + esc(currentEmail) + "</b></p>" +
      (isAdmin
        ? '<a role="menuitem" class="mp-link" href="admin.html"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>' + esc(t("admin")) + "</a>"
        : "") +
      '<a role="menuitem" class="mp-link" href="#conta"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></svg>' + esc(t("accountPage")) + "</a>" +
      '<a role="menuitem" class="mp-link" href="#sobre"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 5 6.5v5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9v-5z"/><path d="M12 10.5v5M12 7.8v.4"/></svg>' + esc(t("privacy")) + "</a>" +
      '<a role="menuitem" class="mp-link" href="#novidades"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h14v15H5z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/></svg>' + esc(t("news")) + (newsUnseen() ? '<i class="mp-dot" aria-label="' + esc(lang === "en" ? "New" : "Novo") + '"></i>' : "") + "</a>" +
      '<hr><button role="menuitem" data-g="signout" class="mp-out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h9"/></svg>' + esc(t("signout")) + "</button>";
    placePop(pop, btn);
  }

  function openCerts(btn) {
    var pop = document.getElementById("certPop");
    if (!pop.hidden) {
      closePops();
      return;
    }
    closePops();
    pop.innerHTML =
      '<p class="mp-head"><span>' + esc(t("certsTitle")) + "</span></p>" +
      Object.keys(CERTS)
        .map(function (id) {
          var on = ACCESS.indexOf(id) >= 0, cur = id === CERT;
          return (
            '<button role="menuitem" class="mp-cert' + (cur ? " on" : "") + '" data-cert="' + id + '"' + (on ? "" : ' disabled aria-disabled="true"') + ' data-g="certpick" data-v="' + id + '">' +
            '<span class="cs-code">' + EMB[id] + CERTS[id].code + '</span><span class="mp-cname">' + esc(CERTS[id].name) + "</span>" +
            '<span class="pill' + (cur ? " ok" : "") + '">' + esc(cur ? t("current") : on ? t("open") : t("noAccess")) + "</span></button>"
          );
        })
        .join("") +
      '<p class="mp-foot">' + esc(t("moreCerts")) + "</p>";
    placePop(pop, btn);
  }

  function newsUnseen() {
    var latest = window.CSA_NEWS_LATEST || "";
    return !!latest && (safeGet("csa2-news-seen") || "") < latest;
  }

  function pwFormHTML() {
    return (
      '<p class="gate-msg" role="status" hidden></p>' +
      '<form data-g="pwchange" class="acct-form" novalidate>' +
      passField("gPass", t("newPassword"), 'autocomplete="new-password" minlength="8"') +
      passField("gPass2", t("confirmPassword"), 'autocomplete="new-password" minlength="8"') +
      '<div class="dlg-actions acct-actions"><button class="btn primary" type="submit">' + esc(t("savePassword")) + "</button></div></form>"
    );
  }

  function deleteHTML() {
    armedDelete = false;
    return '<p class="gate-msg" role="status" hidden></p><div class="acct-actions"><button class="btn danger" type="button" data-g="delacct">' + esc(t("deleteAccount")) + "</button></div>";
  }

  function dlgMsg(msg, ok, from) {
    var box = from && from.closest ? from.closest("[data-msgbox]") : null;
    var m = box ? box.querySelector(".gate-msg") : document.querySelector("#dlg .gate-msg");
    if (!m) return;
    m.textContent = msg;
    m.hidden = false;
    m.classList.toggle("err", !ok);
    m.classList.toggle("ok", !!ok);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePops();
  });
  document.addEventListener("click", function (ev) {
    if (ev.target.closest(".menu-pop a") || (!ev.target.closest(".menu-pop") && !ev.target.closest('[data-g="usermenu"],[data-g="certs"]'))) closePops();
  }, true);

  function busy(form, on) {
    var b = form && form.querySelector('button[type="submit"]');
    if (b) b.disabled = on;
  }

  function normCode(c) {
    return String(c || "").trim().toUpperCase();
  }

  function authError(e) {
    var m = (e && e.message) || "";
    if (/invalid login/i.test(m)) return t("badLogin");
    if (/not confirmed/i.test(m)) return t("notConfirmed");
    if (/password/i.test(m) && /(6|8)/.test(m)) return t("shortPassword");
    return m || t("genericError");
  }

  function listAccess(uid) {
    return sb
      .from("entitlements")
      .select("cert")
      .eq("user_id", uid)
      .then(function (r) {
        if (r.error) throw r.error;
        return (r.data || [])
          .map(function (x) {
            return x.cert;
          })
          .filter(function (c) {
            return !!CERTS[c];
          });
      });
  }

  function redeem(code) {
    return sb.rpc("redeem_access_code", { p_code: normCode(code) }).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }

  function afterSignIn(session) {
    var uid = session.user.id;
    if (safeGet("csa2-uid") && safeGet("csa2-uid") !== uid) {
      allCertKeys().forEach(function (k) {
        safeSet(k, null);
      });
    }
    safeSet("csa2-uid", uid);
    showLoading();
    var pending = safeGet("csa2-pending-code");
    var step = pending
      ? redeem(pending)
          .catch(function () {
            return null;
          })
          .then(function () {
            safeSet("csa2-pending-code", null);
          })
      : Promise.resolve();
    return step
      .then(function () {
        return listAccess(uid);
      })
      .then(function (list) {
        ACCESS = list;
        if (!list.length) {
          showUnlock();
          return;
        }
        if (list.indexOf(CERT) < 0) {
          CERT = list.indexOf("csa") >= 0 ? "csa" : list[0];
          safeSet("trainer-cert", CERT);
          applyCert();
        }
        return loadContent()
          .then(function (content) {
            boot(session, content);
          })
          .catch(function (e) {
            showMessage(e && e.message === "empty" ? t("emptyContent") : t("loadError"), e && e.message === "empty" ? null : e);
          });
      })
      .catch(function (e) {
        showMessage(t("loadError"), e);
      });
  }

  function loadContent() {
    return sb
      .from("cert_content")
      .select("key,data")
      .eq("cert", CERT)
      .then(function (r) {
        if (r.error) throw r.error;
        var rows = r.data || [];
        if (!rows.length) throw new Error("empty");
        var byKey = {};
        rows.forEach(function (row) {
          byKey[row.key] = row.data;
        });
        var meta = byKey["data.meta"];
        if (!meta) throw new Error("empty");
        var parts = Object.keys(byKey)
          .filter(function (k) {
            return /^data\.q\d+$/.test(k);
          })
          .sort(function (a, b) {
            return parseInt(a.slice(6), 10) - parseInt(b.slice(6), 10);
          });
        var questions = [];
        parts.forEach(function (k) {
          questions = questions.concat(byKey[k]);
        });
        return {
          "data.json": { meta: meta.meta, domains: meta.domains, questions: questions },
          "labs.json": byKey.labs || { labs: [], map: {} },
          "topics.json": byKey.topics || null,
          "en.json": byKey.en || null,
          "cards.json": byKey.cards || null,
        };
      });
  }

  function boot(session, content) {
    var uid = session.user.id;
    var realFetch = window.fetch.bind(window);
    window.fetch = function (u, o) {
      var k = String(u).split("/").pop();
      if (Object.prototype.hasOwnProperty.call(content, k)) {
        var v = content[k];
        return Promise.resolve({
          ok: !!v,
          status: v ? 200 : 404,
          json: function () {
            return Promise.resolve(JSON.parse(JSON.stringify(v)));
          },
        });
      }
      return realFetch(u, o);
    };

    var docs = {
      collection: function () {
        return {
          doc: function (name) {
            var key = CERT + ":" + name;
            return {
              get: function () {
                return sb
                  .from("user_docs")
                  .select("data")
                  .eq("doc", key)
                  .maybeSingle()
                  .then(function (r) {
                    if (r.error) throw { code: "unavailable" };
                    return {
                      exists: !!r.data,
                      data: function () {
                        return r.data ? r.data.data : null;
                      },
                    };
                  });
              },
              set: function (body) {
                return sb
                  .from("user_docs")
                  .upsert({ user_id: uid, doc: key, data: body, updated_at: new Date().toISOString() })
                  .then(function (r) {
                    if (r.error) throw { code: "unavailable" };
                  });
              },
            };
          },
        };
      },
    };
    window.claude = {
      use: function (name) {
        if (name === "db") return Promise.resolve(docs);
        if (name === "user")
          return Promise.resolve({
            id: function () {
              return Promise.resolve(uid);
            },
          });
        return Promise.resolve(null);
      },
    };

    window.CSA_BACKEND = {
      cert: CERT,
      certs: ACCESS.slice(),
      uid: uid,
      email: session.user.email || "",
      isAdmin: function () {
        return isAdmin;
      },
      pwFormHTML: pwFormHTML,
      deleteHTML: deleteHTML,
      privacyHTML: function () {
        return t("privacyHtml");
      },
      lbList: function () {
        return sb
          .from("leaderboard")
          .select("user_id,display_name,score,readiness,coverage,accuracy7,exams_avg,streak,answers,profile,updated_at")
          .eq("cert", CERT)
          .eq("hidden", false)
          .then(function (r) {
            if (r.error) throw r.error;
            return r.data || [];
          });
      },
      lbMine: function () {
        return sb
          .from("leaderboard")
          .select("*")
          .eq("cert", CERT)
          .eq("user_id", uid)
          .maybeSingle()
          .then(function (r) {
            if (r.error) throw r.error;
            return r.data;
          });
      },
      lbSave: function (row) {
        row.user_id = uid;
        row.cert = CERT;
        row.updated_at = new Date().toISOString();
        return sb
          .from("leaderboard")
          .upsert(row)
          .select()
          .maybeSingle()
          .then(function (r) {
            if (r.error) throw r.error;
            return r.data || row;
          });
      },
      cmList: function () {
        return sb
          .from("comments")
          .select("id,qid,user_id,author,body,created_at,edited_at")
          .eq("cert", CERT)
          .order("created_at", { ascending: true })
          .then(function (r) {
            if (r.error) throw r.error;
            return r.data || [];
          });
      },
      cmAdd: function (qid, author, body) {
        return sb
          .from("comments")
          .insert({ cert: CERT, qid: qid, user_id: uid, author: String(author || "").slice(0, 40), body: body })
          .then(function (r) {
            if (r.error) throw r.error;
          });
      },
      cmEdit: function (id, body) {
        return sb
          .from("comments")
          .update({ body: body, edited_at: new Date().toISOString() })
          .eq("id", id)
          .then(function (r) {
            if (r.error) throw r.error;
          });
      },
      cmDel: function (id) {
        return sb
          .from("comments")
          .delete()
          .eq("id", id)
          .then(function (r) {
            if (r.error) throw r.error;
          });
      },
      adminData: function () {
        return Promise.all([
          sb.from("user_docs").select("user_id,doc,data,updated_at").in("doc", [CERT + ":progress", CERT + ":days", CERT + ":exams"]),
          sb.from("leaderboard").select("user_id,display_name,hidden").eq("cert", CERT),
        ]).then(function (r) {
          if (r[0].error) throw r[0].error;
          return { docs: r[0].data || [], lb: (r[1].data || []) };
        });
      },
      // resumo da turma (só totais e médias): o administrador publica, quem tem acesso lê
      classStats: function () {
        return sb
          .from("cert_content")
          .select("data,updated_at")
          .eq("cert", CERT)
          .eq("key", "class.stats")
          .maybeSingle()
          .then(function (r) {
            if (r.error) throw r.error;
            return r.data || null;
          });
      },
      classStatsSave: function (data) {
        return sb
          .from("cert_content")
          .upsert({ cert: CERT, key: "class.stats", data: data, updated_at: new Date().toISOString() })
          .then(function (r) {
            if (r.error) throw r.error;
          });
      },
      lbLeave: function () {
        return sb
          .from("leaderboard")
          .delete()
          .eq("cert", CERT)
          .eq("user_id", uid)
          .then(function (r) {
            if (r.error) throw r.error;
          });
      },
    };

    var foot = document.querySelector(".side-foot");
    if (foot && !document.getElementById("acct")) {
      var row = document.createElement("div");
      row.className = "acct";
      row.id = "acct";
      var email = session.user.email || "";
      row.innerHTML =
        '<button class="acct-btn" data-g="usermenu" aria-haspopup="menu" aria-expanded="false" title="' + esc(email) + '">' +
        '<i aria-hidden="true">' + esc((email[0] || "?").toUpperCase()) + "</i><span>" + esc(email) + "</span>" +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 14 5-5 5 5"/></svg></button>';
      foot.insertBefore(row, foot.firstChild);
    }
    currentEmail = email;
    var turmaTab = document.querySelector('[data-tab="turma"]');
    if (turmaTab) turmaTab.hidden = false;
    sb.from("admins")
      .select("user_id")
      .eq("user_id", uid)
      .maybeSingle()
      .then(function (r) {
        isAdmin = !r.error && !!r.data;
        // quem já estava na página Turma passa à vista de administrador
        if (isAdmin && location.hash === "#turma") window.dispatchEvent(new HashChangeEvent("hashchange"));
      });

    certBar();
    gate.hidden = true;
    gate.innerHTML = "";
    document.body.classList.remove("gated");
    var s = document.createElement("script");
    s.src = "js/app.js?v=dev";
    document.body.appendChild(s);
  }

  function signOut() {
    safeSet("csa2-pending-code", null);
    sb.auth.signOut().then(function () {
      location.reload();
    });
  }

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-g]");
    if (!el || el.tagName === "FORM") return;
    var a = el.dataset.g;
    if (a === "signout") closePops();
    if (a === "lang") {
      lang = el.dataset.v === "en" ? "en" : "pt";
      safeSet("csa2-lang", lang);
      document.documentElement.lang = lang === "en" ? "en" : "pt-PT";
      if (gate.hidden) return;
      if (gate.querySelector('form[data-g="unlock"]')) showUnlock();
      else showAuth();
    } else if (a === "mode") {
      mode = el.dataset.v;
      notice = "";
      showAuth();
    } else if (a === "signout") {
      signOut();
    } else if (a === "usermenu") {
      openUserMenu(el);
    } else if (a === "certs") {
      openCerts(el);
    } else if (a === "certpick") {
      closePops();
      pickCert(el.dataset.v);
    } else if (a === "dlgclose") {
      document.getElementById("dlg").close();
    } else if (a === "delacct") {
      if (!armedDelete) {
        armedDelete = true;
        dlgMsg(t("deleteConfirm"), false, el);
        el.textContent = t("deleteGo");
        return;
      }
      el.disabled = true;
      sb.rpc("delete_my_account").then(function (r) {
        if (r.error) throw r.error;
        allCertKeys().concat(["csa2-uid", "trainer-cert"]).forEach(function (k) {
          safeSet(k, null);
        });
        return sb.auth.signOut();
      }).then(function () {
        location.reload();
      }).catch(function () {
        el.disabled = false;
        dlgMsg(t("deleteError"), false, el);
      });
    } else if (a === "eye") {
      var inp = el.parentNode.querySelector("input");
      var show = inp.type === "password";
      inp.type = show ? "text" : "password";
      el.setAttribute("aria-pressed", show ? "true" : "false");
      el.setAttribute("aria-label", show ? t("hidePassword") : t("showPassword"));
    }
  });

  document.addEventListener("submit", function (ev) {
    var f = ev.target.closest("form[data-g]");
    if (!f) return;
    ev.preventDefault();
    var a = f.dataset.g;
    var email = (f.querySelector("#gEmail") || {}).value;
    var pass = (f.querySelector("#gPass") || {}).value;
    var code = (f.querySelector("#gCode") || {}).value;
    var pass2 = (f.querySelector("#gPass2") || {}).value;
    busy(f, true);
    var done = function () {
      busy(f, false);
    };
    if (a === "signin") {
      sb.auth
        .signInWithPassword({ email: email, password: pass })
        .then(function (r) {
          if (r.error) throw r.error;
          notice = "";
          return afterSignIn(r.data.session);
        })
        .catch(function (e) {
          fail(authError(e));
        })
        .then(done);
    } else if (a === "signup") {
      if ((pass || "").length < 8) {
        fail(t("shortPassword"));
        done();
        return;
      }
      if (pass !== pass2) {
        fail(t("mismatch"));
        done();
        return;
      }
      sb.rpc("check_access_code", { p_code: normCode(code) })
        .then(function (r) {
          if (r.error || !r.data) throw { message: t("badCode") };
          safeSet("csa2-pending-code", normCode(code));
          return sb.auth.signUp({
            email: email,
            password: pass,
            options: { emailRedirectTo: location.origin + location.pathname },
          });
        })
        .then(function (r) {
          if (r.error) throw r.error;
          if (r.data.session) return afterSignIn(r.data.session);
          mode = "signin";
          notice = t("checkEmail");
          showAuth();
        })
        .catch(function (e) {
          fail(e && e.message === t("badCode") ? t("badCode") : authError(e));
        })
        .then(done);
    } else if (a === "forgot") {
      sb.auth
        .resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })
        .then(function () {
          mode = "signin";
          notice = t("resetSent");
          showAuth();
        })
        .catch(function (e) {
          fail(authError(e));
        })
        .then(done);
    } else if (a === "recover") {
      if ((pass || "").length < 8) {
        fail(t("shortPassword"));
        done();
        return;
      }
      if (pass !== pass2) {
        fail(t("mismatch"));
        done();
        return;
      }
      sb.auth
        .updateUser({ password: pass })
        .then(function (r) {
          if (r.error) throw r.error;
          notice = t("passwordSaved");
          return sb.auth.getSession().then(function (s) {
            return afterSignIn(s.data.session);
          });
        })
        .catch(function (e) {
          fail(authError(e));
        })
        .then(done);
    } else if (a === "pwchange") {
      var showErr = function (msg) {
        dlgMsg(msg, false, f);
        done();
      };
      if ((pass || "").length < 8) return showErr(t("shortPassword"));
      if (pass !== pass2) return showErr(t("mismatch"));
      sb.auth
        .updateUser({ password: pass })
        .then(function (r) {
          if (r.error) throw r.error;
          f.reset();
          dlgMsg(t("passwordChanged"), true, f);
        })
        .catch(function (e) {
          dlgMsg(authError(e), false, f);
        })
        .then(done);
    } else if (a === "unlock") {
      redeem(code)
        .then(function (cert) {
          if (!cert) throw new Error("bad");
          notice = "";
          return sb.auth.getSession().then(function (s) {
            return afterSignIn(s.data.session);
          });
        })
        .catch(function () {
          fail(t("badCode"));
        })
        .then(done);
    }
  });

  if (!window.supabase || !cfg.supabaseUrl || !cfg.supabaseKey) {
    gate.hidden = false;
    notice = t("noConfig");
    layout("", "", "");
    return;
  }

  sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);
  var recovering = /type=recovery/.test(location.hash);
  sb.auth.onAuthStateChange(function (event) {
    if (event === "PASSWORD_RECOVERY") {
      recovering = true;
      mode = "recover";
      showAuth();
    }
  });
  showLoading();
  sb.auth.getSession().then(function (r) {
    var session = r.data && r.data.session;
    if (recovering) {
      mode = "recover";
      showAuth();
    } else if (session) afterSignIn(session);
    else showAuth();
  });
})();
