document.addEventListener('DOMContentLoaded', () => {
  // ===== Elementos =====
  const sobre = document.querySelector('.sobre');
  const carta = document.querySelector('.carta');

  // ===== Volumen (de 0 a 1) =====
  const VOLUMEN_FONDO = 0.12;
  const VOLUMEN_CANCIONES = 0.35;

  // ===== Música de fondo =====
  const fondo = new Audio('eres-tu-matisse-reik.mp3');
  fondo.loop = true;
  fondo.volume = VOLUMEN_FONDO;

  // ===== Control del fondo =====
  let fondoActivo = true;
  const reproductores = [];

  function actualizarFondo() {
    const hayOtraCancion = reproductores.some(audio => !audio.paused);
    if (fondoActivo && !hayOtraCancion) fondo.play().catch(() => {});
    else fondo.pause();
  }

  const botonFondo = document.createElement('button');
  botonFondo.type = 'button';
  botonFondo.textContent = '🔊';
  botonFondo.setAttribute('aria-label', 'Detener la música de fondo');
  botonFondo.style.cssText = 'position:fixed; left:8px; bottom:8px; z-index:60; width:36px; height:36px; border:0; border-radius:50%; background:#FCEEF2; box-shadow:0 3px 8px rgba(114,36,62,.3); font-size:17px; cursor:pointer;';
  botonFondo.addEventListener('click', () => {
    fondoActivo = !fondoActivo;
    botonFondo.textContent = fondoActivo ? '🔊' : '🔇';
    botonFondo.setAttribute('aria-label', fondoActivo ? 'Detener la música de fondo' : 'Activar la música de fondo');
    actualizarFondo();
  });
  document.body.append(botonFondo);

  // ===== Canciones (botón: archivo y símbolo) =====
  const canciones = {
    musica: { archivo: 'me-gustas-mucho-banda-ms.mp3', simbolo: '𑣲𝄞ִ་༘࿐𝄞𝄢℘' },
    luna:   { archivo: 'selene-jorge-cuellar.mp3',          simbolo: '⁎⭑꙳⭒☪︎⭒꙳⁎⭑' },
    deseo:  { archivo: 'hecha-pa-mi-grupo-frontera.mp3',     simbolo: '♡ ♫ ♡' }
  };

  // ===== Último deseo =====
  const deseo = document.createElement('div');
  deseo.className = 'sorpresa deseo-contenido';
  deseo.innerHTML = `
    <h2>MI DESEO</h2>
    <p>Solo pido que me muestres todo de ti, cada cosa buena y mala que dices tener; aunque todo será bueno para mí, que seas egoísta conmigo, ser tu lugar seguro, que jamás te contengas conmigo si deseas algo.</p>
  `;
  document.body.append(deseo);

  // Convertir los corazones del final en un botón
  const firma = carta.querySelector('.mensaje p:last-of-type');
  firma.innerHTML = firma.innerHTML.replace(
    /(?:\u2764\uFE0F?\s*){3}/,
    '<button type="button" class="corazones" aria-label="Ver mi deseo" style="border:0; background:none; font:inherit; cursor:pointer;">❤️❤️❤️</button>'
  );

  const sorpresas = document.querySelectorAll('.sorpresa');

  // ===== Acomodo =====
  carta.append(document.querySelector('.universo'));
  document.body.append(carta, ...sorpresas);

  // ===== Botón de cerrar =====
  function ponerCerrar(panel, accion) {
    const boton = document.createElement('button');
    boton.className = 'cerrar';
    boton.textContent = '✕';
    boton.setAttribute('aria-label', 'Cerrar');
    boton.addEventListener('click', accion);
    panel.prepend(boton);
  }

  // ===== Carta principal =====
  let espera;

  sobre.addEventListener('click', () => {
    sobre.classList.add('abierto');
    actualizarFondo();
    clearTimeout(espera);
    espera = setTimeout(() => carta.classList.add('visible'), 600);
  });

  ponerCerrar(carta, () => {
    clearTimeout(espera);
    carta.classList.remove('visible');
    sobre.classList.remove('abierto');
  });

  // ===== Cartitas =====
  sorpresas.forEach(sorpresa => {
    const nombre = sorpresa.classList[1].replace('-contenido', '');
    const cancion = canciones[nombre];

    const cartita = document.createElement('div');
    cartita.className = 'cartita';
    cartita.append(...sorpresa.childNodes);

    const mini = document.createElement('button');
    mini.className = 'mini';
    mini.setAttribute('aria-label', 'Abrir cartita');
    mini.innerHTML = '<span class="cuerpo"></span><span class="solapa"></span><span class="sello"></span>';

    sorpresa.append(mini, cartita);

    // ===== Reproductor =====
    let audio;

    if (cancion) {
      audio = new Audio(cancion.archivo);
      audio.loop = true;
      audio.volume = VOLUMEN_CANCIONES;
      reproductores.push(audio);

      const control = document.createElement('button');
      control.type = 'button';
      control.textContent = cancion.simbolo;
      control.setAttribute('aria-label', 'Pausar o reanudar la música');
      control.style.cssText = 'display:block; margin:6px auto; padding:8px; border:0; background:none; color:#9B1C2E; font-size:clamp(24px,7vw,36px); line-height:1.6; white-space:nowrap; cursor:pointer; transition:opacity .3s;';
      control.addEventListener('click', () => {
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
      });
      audio.addEventListener('play', () => {
        fondo.pause();
        control.style.opacity = '1';
      });
      audio.addEventListener('pause', () => control.style.opacity = '.5');
      cartita.append(control);
    }

    let esperaMini;

    mini.addEventListener('click', () => {
      mini.classList.add('abierto');
      audio?.play().catch(() => {});
      clearTimeout(esperaMini);
      esperaMini = setTimeout(() => sorpresa.classList.add('leyendo'), 700);
    });

    function cerrarCartita() {
      clearTimeout(esperaMini);
      sorpresa.classList.remove('visible');

      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        actualizarFondo();
      }

      esperaMini = setTimeout(() => {
        sorpresa.classList.remove('leyendo');
        mini.classList.remove('abierto');
      }, 500);
    }

    ponerCerrar(sorpresa, cerrarCartita);

    // Cerrar al tocar fuera del sobre o de la cartita
    sorpresa.addEventListener('click', evento => {
      if (evento.target === sorpresa) cerrarCartita();
    });
  });

  // ===== Botones =====
  document.querySelectorAll('.icono').forEach(icono => {
    icono.addEventListener('click', () => {
      const nombre = icono.classList[1];
      document.querySelector(`.${nombre}-contenido`).classList.add('visible');
    });
  });

  carta.querySelector('.corazones')?.addEventListener('click', () => {
    deseo.classList.add('visible');
  });

  // ===== Navidad: nieve y mensaje secreto =====
  const estilos = document.createElement('style');

  estilos.textContent = `
    .navidad {
      position: fixed;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 50;
    }

    .copo {
      position: absolute;
      top: -30px;
      color: #fff;
      text-shadow: 0 0 4px #c2517a;
      animation: caer linear infinite;
    }

    .letra {
      position: absolute;
      top: -30px;
      color: #fff;
      font-family: Georgia, serif;
      font-size: 19px;
      font-weight: bold;
      text-shadow: 0 0 5px #c2517a;
      opacity: 0;
      animation: caerLetra 9s linear forwards;
    }

    .carta {
      padding-bottom: 130px;
    }

    @keyframes caer {
      to {
        transform: translate(40px, 110vh) rotate(360deg);
      }
    }

    @keyframes caerLetra {
      0% {
        transform: translateY(0);
        opacity: 0;
      }

      15% {
        opacity: .9;
      }

      80% {
        opacity: .9;
      }

      100% {
        transform: translateY(110vh);
        opacity: 0;
      }
    }
  `;

  document.head.append(estilos);

  const navidad = document.createElement('div');
  navidad.className = 'navidad';
  navidad.setAttribute('aria-hidden', 'true');
  document.body.append(navidad);

  // ===== Copos de nieve =====
  for (let i = 0; i < 40; i++) {
    const copo = document.createElement('span');

    copo.className = 'copo';
    copo.textContent = '❄';
    copo.style.left = `${Math.random() * 100}%`;
    copo.style.fontSize = `${10 + Math.random() * 16}px`;
    copo.style.animationDuration = `${7 + Math.random() * 8}s`;
    copo.style.animationDelay = `-${Math.random() * 15}s`;

    navidad.append(copo);
  }

  // ===== Mensaje secreto: TE AMO =====
  const letras = ['T', 'E', 'A', 'M', 'O'];

  function lanzarTeAmo() {
    letras.forEach((letra, i) => {
      const elemento = document.createElement('span');

      elemento.className = 'letra';
      elemento.textContent = letra;
      elemento.style.left = `${15 + Math.random() * 70}%`;
      elemento.style.animationDelay = `${i * 4}s`;
      elemento.addEventListener('animationend', () => elemento.remove());

      navidad.append(elemento);
    });
  }

  // Empieza al abrir el sobre (solo la primera vez)
  sobre.addEventListener('click', () => {
    lanzarTeAmo();
    setInterval(lanzarTeAmo, 35000); // 25 s de palabra + 10 s de pausa
  }, { once: true });
});