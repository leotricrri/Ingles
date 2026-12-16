// DATOS INICIALES (Se actualizan cada vez que generas una historia con IA)
let historiaActual = JSON.parse(localStorage.getItem('ultima_historia')) || {
  titulo: "A Rainy Morning in London",
  texto: "Emma woke up early to the sound of rain hitting her window. She decided to make a warm cup of coffee before heading to the train station. Even though the weather was gloomy, she felt excited about her new job.",
  preguntas: [
    {
      pregunta: "What did Emma do before going to the train station?",
      opciones: ["She read a book", "She made a cup of coffee", "She called her friend"],
      correcta: 1
    },
    {
      pregunta: "How did Emma feel about her new job?",
      opciones: ["Nervous", "Tired", "Excited"],
      correcta: 2
    }
  ]
};

let vocabulario = JSON.parse(localStorage.getItem('mi_vocabulario')) || [
  { palabra: "Gloomy", ejemplo: "The weather was dark and gloomy.", opciones: ["Soleado", "Sombrío / Triste", "Caluroso"], correcta: 1 },
  { palabra: "Heading to", ejemplo: "She is heading to the station.", opciones: ["Dirigiéndose a", "Regresando de", "Evitando"], correcta: 0 },
  { palabra: "Even though", ejemplo: "Even though it rained, we went out.", opciones: ["Por lo tanto", "Sin embargo", "Aunque"], correcta: 2 }
];

// NAVEGACIÓN Y CONFIGURACIÓN
function mostrarSeccion(seccion) {
  detenerTexto();
  ['lectura', 'juego', 'config'].forEach(s => {
    document.getElementById(`sec-${s}`).classList.toggle('oculto', s !== seccion);
    document.getElementById(`btn-${s}`).classList.toggle('active', s === seccion);
  });
}

function guardarApiKey() {
  const key = document.getElementById('input-api-key').value.trim();
  if (!key) return;
  localStorage.setItem('gemini_api_key', key);
  document.getElementById('estado-api').textContent = '✅ Clave guardada en tu celular.';
}

// CONEXIÓN CON GEMINI API (CON RESPALDO AUTOMÁTICO DE MODELOS)
async function generarContenidoIA() {
  const apiKey = localStorage.getItem('gemini_api_key');
  if (!apiKey) {
    alert('Primero pega tu API Key gratuita en la pestaña ⚙️ API');
    mostrarSeccion('config');
    return;
  }

  const nivel = document.getElementById('nivel-ingles').value;
  const tema = document.getElementById('tema-historia').value.trim() || 'la vida cotidiana o un viaje interesante';
  const btn = document.getElementById('btn-generar');

  btn.disabled = true;
  btn.textContent = '⏳ Escribiendo historia y vocabulario...';

  const prompt = `Crea una historia corta en inglés (120-160 palabras) de nivel ${nivel} sobre: ${tema}.
  Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta:
  {
    "titulo": "Título en inglés",
    "texto": "Texto completo de la historia en inglés",
    "preguntas": [
      { "pregunta": "Pregunta de comprensión en inglés", "opciones": ["Opción A", "Opción B", "Opción C"], "correcta": 0 }
    ],
    "vocabulario": [
      { "palabra": "Palabra clave del texto", "ejemplo": "Oración corta usando esa palabra", "opciones": ["Traducción 1", "Traducción 2", "Traducción 3"], "correcta": 0 }
    ]
  }
  Incluye 3 preguntas de comprensión y 5 palabras clave extraídas de la historia (con 3 opciones en español donde 'correcta' es el índice 0, 1 o 2).`;

  try {
    const modelos = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let data = null;

    for (const mod of modelos) {
      const sub = "generativelanguage";
      const dom = ".googleapis.com";
      const ruta = `/v1beta/models/${mod}:generateContent?key=`;
      const response = await fetch("https://" + sub + dom + ruta + apiKey, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      data = await response.json();
      if (!data.error) break;
    }

    if (data.error) throw new Error(data.error.message);

    const resultado = JSON.parse(data.candidates[0].content.parts[0].text);

    // Guardar historia y sumar palabras nuevas al mazo
    historiaActual = { titulo: resultado.titulo, texto: resultado.texto, preguntas: resultado.preguntas };
    localStorage.setItem('ultima_historia', JSON.stringify(historiaActual));

    vocabulario = [...resultado.vocabulario, ...vocabulario];
    localStorage.setItem('mi_vocabulario', JSON.stringify(vocabulario));

    inicializarLectura();
    indicePalabra = 0;
    cargarPreguntaJuego();
  } catch (error) {
    alert('Error al generar: ' + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '✨ Generar nueva historia con IA';
  }
}

// LECTURA Y AUDIO
function inicializarLectura() {
  document.getElementById('titulo-historia').textContent = historiaActual.titulo;
  document.getElementById('texto-historia').textContent = historiaActual.texto;

  const contPreguntas = document.getElementById('preguntas');
  contPreguntas.innerHTML = '';
  historiaActual.preguntas.forEach((p, idx) => {
    const div = document.createElement('div');
    div.className = 'opcion-test';
    div.innerHTML = `<p><strong>${idx + 1}. ${p.pregunta}</strong></p>`;
    p.opciones.forEach((op, opIdx) => {
      const btn = document.createElement('button');
      btn.textContent = op;
      btn.onclick = () => {
        btn.style.background = opIdx === p.correcta ? '#bbf7d0' : '#fecaca';
      };
      div.appendChild(btn);
    });
    contPreguntas.appendChild(div);
  });
}

function leerTexto() {
  if (speechSynthesis.paused) { speechSynthesis.resume(); return; }
  speechSynthesis.cancel();
  const mensaje = new SpeechSynthesisUtterance(historiaActual.texto);
  mensaje.lang = 'en-US';
  mensaje.rate = parseFloat(document.getElementById('velocidad').value);
  speechSynthesis.speak(mensaje);
}

function pausarTexto() { speechSynthesis.pause(); }
function detenerTexto() { speechSynthesis.cancel(); }

// JUEGO DE VOCABULARIO
let indicePalabra = 0;

function cargarPreguntaJuego() {
  document.getElementById('contador-palabras').textContent = `${vocabulario.length} palabras`;
  const item = vocabulario[indicePalabra % vocabulario.length];
  document.getElementById('palabra-reto').textContent = item.palabra;
  document.getElementById('ejemplo-reto').textContent = `"${item.ejemplo}"`;
  document.getElementById('feedback-juego').textContent = '';

  const cont = document.getElementById('opciones-juego');
  cont.innerHTML = '';
  item.opciones.forEach((op, idx) => {
    const btn = document.createElement('button');
    btn.textContent = op;
    btn.onclick = () => {
      if (idx === item.correcta) {
        btn.style.background = '#bbf7d0';
        document.getElementById('feedback-juego').textContent = '✅ ¡Correcto!';
      } else {
        btn.style.background = '#fecaca';
        document.getElementById('feedback-juego').textContent = '❌ Intenta de nuevo';
      }
    };
    cont.appendChild(btn);
  });
  indicePalabra++;
}

// INICIO
const savedKey = localStorage.getItem('gemini_api_key');
if (savedKey) document.getElementById('input-api-key').value = savedKey;
inicializarLectura();
cargarPreguntaJuego();
