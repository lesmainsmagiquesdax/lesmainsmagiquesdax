/* =============================================================
   LES MAINS MAGIQUES DAX — Animations et effets de la page
   (aucune modification nécessaire pour changer les textes)
   ============================================================= */

// Animations réduites si la personne l'a demandé dans son système
const moinsAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Souris présente (ordinateur) : active les effets au survol
const avecSouris = window.matchMedia('(hover: hover) and (pointer: fine)').matches;


// ---------- Menu mobile (bouton "burger") ----------
const boutonMenu = document.getElementById('menu-bouton');
const menu = document.getElementById('menu');

if (boutonMenu && menu) {
  const fermerMenu = () => {
    menu.classList.remove('ouvert');
    boutonMenu.setAttribute('aria-expanded', 'false');
    boutonMenu.setAttribute('aria-label', 'Ouvrir le menu');
  };
  boutonMenu.addEventListener('click', () => {
    const ouvert = menu.classList.toggle('ouvert');
    boutonMenu.setAttribute('aria-expanded', String(ouvert));
    boutonMenu.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  menu.querySelectorAll('a').forEach((lien) => lien.addEventListener('click', fermerMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermerMenu(); });
}


// ---------- Effets liés au défilement ----------
// (en-tête, barre de progression, bouton "haut", parallaxe)
const entete = document.getElementById('entete');
const progression = document.getElementById('progression');
const boutonHaut = document.getElementById('haut');
const fondAccueil = document.querySelector('.accueil__fond');
const fondsParallaxe = document.querySelectorAll('.parallaxe');

let calculPrevu = false;
function auDefilement() {
  const y = window.scrollY;
  const hauteurMax = document.documentElement.scrollHeight - window.innerHeight;

  if (entete) entete.classList.toggle('defile', y > 40);
  if (progression) progression.style.setProperty('--avancement', hauteurMax > 0 ? y / hauteurMax : 0);
  if (boutonHaut) boutonHaut.classList.toggle('visible', y > window.innerHeight * 0.8);

  if (!moinsAnimations) {
    // L'image d'accueil descend plus lentement que la page
    if (fondAccueil && y < window.innerHeight * 1.2) {
      fondAccueil.style.transform = `translateY(${y * 0.35}px)`;
    }
    // Les bandeaux photo glissent doucement à l'intérieur de leur cadre
    fondsParallaxe.forEach((fond) => {
      const cadre = fond.parentElement.getBoundingClientRect();
      if (cadre.bottom < 0 || cadre.top > window.innerHeight) return;
      const centre = cadre.top + cadre.height / 2 - window.innerHeight / 2;
      fond.style.transform = `translateY(${centre * -0.18}px)`;
    });
  }
  calculPrevu = false;
}
window.addEventListener('scroll', () => {
  if (!calculPrevu) { calculPrevu = true; requestAnimationFrame(auDefilement); }
}, { passive: true });
window.addEventListener('resize', auDefilement);
auDefilement();


// ---------- Apparitions au défilement ----------
const elements = document.querySelectorAll('.apparition');

if ('IntersectionObserver' in window && !moinsAnimations) {
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      const el = entree.target;
      el.classList.add('visible');
      // Une fois apparue, la carte de soin peut réagir vite à la souris
      if (el.classList.contains('carte')) setTimeout(() => el.classList.add('inclinable'), 1400);
      observateur.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  elements.forEach((el) => observateur.observe(el));
} else {
  elements.forEach((el) => el.classList.add('visible', 'inclinable'));
}


// ---------- Fées et papillons qui bougent dans les cadres lumineux ----------
// Chaque cadre « .encadre--papillons » reçoit ses fées et ses papillons animés.
// (Sans animation, les mêmes images restent affichées, immobiles, par le CSS.)
const decorsMagiques = [
  { classe: 'fee fee--1', image: 'fee-verte-miroir.webp' },
  { classe: 'papillon papillon--1', image: 'papillon-1.webp' },
  { classe: 'papillon papillon--2', image: 'papillon-2.webp' },
  { classe: 'fee fee--2', image: 'fee-verte.webp' },
  { classe: 'papillon papillon--3', image: 'papillon-3.webp' },
  { classe: 'fee fee--3', image: 'fee-verte.webp' },
  { classe: 'papillon papillon--4', image: 'papillon-4.webp' },
];
if (!moinsAnimations) {
  document.querySelectorAll('.encadre--papillons').forEach((cadre) => {
    const decor = document.createElement('div');
    decor.className = 'decor-magique';
    decor.setAttribute('aria-hidden', 'true');
    decorsMagiques.forEach(({ classe, image }) => {
      const element = document.createElement('span');
      element.className = 'decor ' + classe;
      const img = document.createElement('img');
      img.src = 'images/' + image;
      img.alt = '';
      img.decoding = 'async';
      element.appendChild(img);
      decor.appendChild(element);
    });
    cadre.prepend(decor);
    cadre.classList.add('encadre--anime');
  });
}


// ---------- Lien du menu de la section affichée ----------
const liensMenu = document.querySelectorAll('.menu a[href^="#"]');
if ('IntersectionObserver' in window && liensMenu.length) {
  const suivi = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      liensMenu.forEach((lien) => lien.classList.toggle('actif', lien.getAttribute('href') === '#' + entree.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => suivi.observe(s));
}


// ---------- Compteur "20 ans" qui défile ----------
document.querySelectorAll('.compteur').forEach((compteur) => {
  if (moinsAnimations) return;
  const cible = parseInt(compteur.dataset.cible, 10);
  const depart = 2200;   // démarre quand la ligne apparaît (en millisecondes)
  const duree = 1600;
  compteur.textContent = '0';
  setTimeout(() => {
    const debut = performance.now();
    const etape = (maintenant) => {
      const t = Math.min((maintenant - debut) / duree, 1);
      const adouci = 1 - Math.pow(1 - t, 3);
      compteur.textContent = Math.round(cible * adouci);
      if (t < 1) requestAnimationFrame(etape);
    };
    requestAnimationFrame(etape);
  }, depart);
});


// ---------- Particules de lumière sur l'accueil ----------
// Petites lueurs dorées et lavande qui montent doucement,
// comme des présences lumineuses.
const toile = document.getElementById('particules');

if (toile && !moinsAnimations) {
  const ctx = toile.getContext('2d');
  const couleurs = ['255,255,255', '230,211,163', '201,164,92', '155,135,201'];
  let largeur, hauteur, particules = [], visible = true;

  function dimensionner() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    largeur = toile.offsetWidth;
    hauteur = toile.offsetHeight;
    toile.width = largeur * ratio;
    toile.height = hauteur * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const nombre = Math.round(Math.min(70, largeur / 14));
    particules = Array.from({ length: nombre }, () => creerParticule(true));
  }

  function creerParticule(partout) {
    return {
      x: Math.random() * largeur,
      y: partout ? Math.random() * hauteur : hauteur + 10,
      r: Math.random() * 2.6 + 0.8,
      vitesse: Math.random() * 0.35 + 0.12,
      oscillation: Math.random() * Math.PI * 2,
      amplitude: Math.random() * 0.6 + 0.2,
      couleur: couleurs[Math.floor(Math.random() * couleurs.length)],
      eclat: Math.random() * Math.PI * 2,
    };
  }

  function dessiner() {
    if (!visible) return;
    ctx.clearRect(0, 0, largeur, hauteur);
    particules.forEach((p, i) => {
      p.y -= p.vitesse;
      p.oscillation += 0.012;
      p.x += Math.sin(p.oscillation) * p.amplitude;
      p.eclat += 0.03;
      if (p.y < -10) particules[i] = creerParticule(false);

      const alpha = 0.35 + Math.sin(p.eclat) * 0.3;
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      halo.addColorStop(0, `rgba(${p.couleur},${alpha + 0.3})`);
      halo.addColorStop(1, `rgba(${p.couleur},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(dessiner);
  }

  // Met l'animation en pause quand l'accueil n'est plus à l'écran
  new IntersectionObserver(([e]) => {
    const etaitVisible = visible;
    visible = e.isIntersecting;
    if (visible && !etaitVisible) requestAnimationFrame(dessiner);
  }).observe(toile);

  dimensionner();
  window.addEventListener('resize', dimensionner);
  requestAnimationFrame(dessiner);
}


// ---------- Cartes de soins qui s'inclinent sous la souris ----------
if (avecSouris && !moinsAnimations) {
  document.querySelectorAll('.carte').forEach((carte) => {
    carte.addEventListener('mousemove', (e) => {
      const zone = carte.getBoundingClientRect();
      const x = (e.clientX - zone.left) / zone.width;   // 0 à 1
      const y = (e.clientY - zone.top) / zone.height;
      carte.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
      carte.style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
      carte.style.setProperty('--mx', `${x * 100}%`);
      carte.style.setProperty('--my', `${y * 100}%`);
    });
    carte.addEventListener('mouseleave', () => {
      carte.style.setProperty('--rx', '0deg');
      carte.style.setProperty('--ry', '0deg');
    });
  });
}


// ---------- Traînée d'étincelles dorées derrière la souris ----------
if (avecSouris && !moinsAnimations) {
  let derniere = 0;
  document.addEventListener('mousemove', (e) => {
    const maintenant = performance.now();
    if (maintenant - derniere < 45) return;   // limite le nombre d'étincelles
    derniere = maintenant;
    const etincelle = document.createElement('span');
    etincelle.className = 'etincelle';
    etincelle.style.left = e.clientX + 'px';
    etincelle.style.top = e.clientY + 'px';
    etincelle.style.setProperty('--dx', (Math.random() * 30 - 15) + 'px');
    etincelle.style.setProperty('--dy', (Math.random() * 25 + 10) + 'px');
    document.body.appendChild(etincelle);
    etincelle.addEventListener('animationend', () => etincelle.remove());
  });
}


// ---------- Formulaire « Laisser un témoignage » ----------
// Le témoignage est envoyé directement par e-mail à Michael (angedamourmichael@gmail.com),
// grâce au service gratuit Web3Forms : le visiteur n'a aucune messagerie à ouvrir.
// ✏️ La clé Web3Forms est dans temoignages.html (champ caché « access_key »).
const formTemoignage = document.getElementById('temoignage-form');

if (formTemoignage) {
  const retour = document.getElementById('temoignage-retour');
  const bouton = formTemoignage.querySelector('button[type="submit"]');
  const texteBouton = bouton.innerHTML;
  const afficher = (message, type) => {
    retour.innerHTML = message;
    retour.className = 'temoignage-form__retour ' + type;
  };

  formTemoignage.addEventListener('submit', async (e) => {
    e.preventDefault();
    const champ = (nom) => (formTemoignage.elements[nom].value || '').trim();

    // Vérifications simples, avec un message clair
    if (!champ('prenom') || !champ('message')) {
      afficher('Merci d\'indiquer votre prénom et votre témoignage.', 'erreur');
      return;
    }
    if (!formTemoignage.elements.accord.checked) {
      afficher('Merci de cocher la case pour accepter la publication.', 'erreur');
      return;
    }
    // Case invisible : seuls les robots la cochent. On ne leur envoie rien.
    if (formTemoignage.elements.botcheck && formTemoignage.elements.botcheck.checked) {
      formTemoignage.reset();
      afficher('Merci beaucoup, votre témoignage a bien été envoyé ! 💜', 'succes');
      return;
    }

    // Contenu de l'e-mail reçu par Michael (tout dans un seul texte, pour garder les accents intacts)
    const texte = [
      `Prénom : ${champ('prenom')}`,
      `Ville : ${champ('ville') || '(non précisée)'}`,
      `Soin reçu : ${champ('soin')}`,
      `Note : ${'★'.repeat(Number(champ('note')))} (${champ('note')}/5)`,
      '',
      'Témoignage :',
      champ('message'),
      '',
      '✔ J\'accepte que ce témoignage soit publié sur le site (prénom et ville uniquement).',
    ].join('\n');
    const donnees = new FormData();
    donnees.append('access_key', champ('access_key'));
    donnees.append('subject', `Nouveau témoignage – ${champ('prenom')}`);
    donnees.append('from_name', 'Site Les Mains Magiques Dax');
    donnees.append('name', champ('prenom'));
    donnees.append('message', texte);

    bouton.disabled = true;
    bouton.textContent = 'Envoi en cours…';
    afficher('', '');
    try {
      const reponse = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: donnees,
      });
      const resultat = await reponse.json();
      if (!reponse.ok || !resultat.success) throw new Error(resultat.message || 'Envoi refusé');
      formTemoignage.reset();
      afficher('Merci beaucoup, votre témoignage a bien été envoyé ! 💜 Je le lirai avec attention.', 'succes');
    } catch (erreur) {
      afficher('Désolé, l\'envoi n\'a pas fonctionné. Vous pouvez m\'envoyer votre témoignage '
        + '<a href="sms:+33774632371">par SMS</a> ou <a href="mailto:angedamourmichael@gmail.com">par e-mail</a>.', 'erreur');
    } finally {
      bouton.disabled = false;
      bouton.innerHTML = texteBouton;
    }
  });
}


// ---------- Carrousel (« La rencontre des âmes ») : flèches, compteur et points ----------
// Sans JavaScript, on fait simplement défiler les pages au doigt ou à la souris.
document.querySelectorAll('.carrousel').forEach((carrousel) => {
  const piste = carrousel.querySelector('.carrousel__piste');
  const pages = Array.from(piste.children);
  const nav = carrousel.querySelector('.carrousel__nav');
  const precedent = carrousel.querySelector('.carrousel__fleche--prec');
  const suivant = carrousel.querySelector('.carrousel__fleche--suiv');
  const compteur = carrousel.querySelector('.carrousel__compteur');
  const zonePoints = carrousel.querySelector('.carrousel__points');
  const doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!pages.length) return;

  const points = pages.map((page, i) => {
    const point = document.createElement('button');
    point.type = 'button';
    point.className = 'carrousel__point';
    point.setAttribute('aria-label', i === 0 ? 'Couverture' : `Page ${i}`);
    point.addEventListener('click', () => aller(i));
    zonePoints.appendChild(point);
    return point;
  });

  // Page affichée = celle dont le bord gauche est le plus proche du défilement actuel
  const pageActuelle = () => {
    const depart = pages[0].offsetLeft;
    let meilleure = 0;
    pages.forEach((page, i) => {
      if (Math.abs(page.offsetLeft - depart - piste.scrollLeft)
          < Math.abs(pages[meilleure].offsetLeft - depart - piste.scrollLeft)) meilleure = i;
    });
    return meilleure;
  };
  const aller = (i) => {
    const cible = Math.max(0, Math.min(pages.length - 1, i));
    piste.scrollTo({ left: pages[cible].offsetLeft - pages[0].offsetLeft, behavior: doux ? 'smooth' : 'auto' });
  };
  const mettreAJour = () => {
    const i = pageActuelle();
    compteur.textContent = `${i + 1} / ${pages.length}`;
    precedent.disabled = i === 0;
    suivant.disabled = i === pages.length - 1;
    points.forEach((point, n) => point.setAttribute('aria-current', n === i ? 'true' : 'false'));
  };

  precedent.addEventListener('click', () => aller(pageActuelle() - 1));
  suivant.addEventListener('click', () => aller(pageActuelle() + 1));
  piste.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); aller(pageActuelle() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); aller(pageActuelle() - 1); }
  });
  let attente = 0;
  piste.addEventListener('scroll', () => {
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(mettreAJour);
  }, { passive: true });

  nav.hidden = false;
  zonePoints.hidden = false;
  mettreAJour();
});


// ---------- Année automatique dans le pied de page ----------
const annee = document.getElementById('annee');
if (annee) annee.textContent = new Date().getFullYear();
