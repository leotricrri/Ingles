// 1. DATOS DE EJEMPLO (Luego los conectaremos a la API de Gemini)
const historiaActual = {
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

                                                            const vocabulario = [
                                                              { palabra: "Gloomy", ejemplo: "The weather was dark and gloomy.", opciones: ["Soleado", "Sombrío / Triste", "Caluroso"], correcta: 1 },
                                                                { palabra: "Heading to", ejemplo: "She is heading to the station.", opciones: ["Dirigiéndose a", "Regresando de", "Evitando"], correcta: 0 },
                                                                  { palabra: "Even though", ejemplo: "Even though it rained, we went out.", opciones: ["Por lo tanto", "Sin embargo", "Aunque"], correcta: 2 }
                                                                  ];

                                                                  // 2. NAVEGACIÓN
                                                                  function mostrarSeccion(seccion) {
                                                                    detenerTexto();
                                                                      document.getElementById('sec-lectura').classList.toggle('oculto', seccion !== 'lectura');
                                                                        document.getElementById('sec-juego').classList.toggle('oculto', seccion !== 'juego');
                                                                          document.getElementById('btn-lectura').classList.toggle('active', seccion === 'lectura');
                                                                            document.getElementById('btn-juego').classList.toggle('active', seccion === 'juego');
                                                                            }

                                                                            // 3. LECTURA Y AUDIO (Web Speech API)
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
                                                                                                                                                        if (speechSynthesis.paused) {
                                                                                                                                                            speechSynthesis.resume();
                                                                                                                                                                return;
                                                                                                                                                                  }
                                                                                                                                                                    speechSynthesis.cancel();
                                                                                                                                                                      const mensaje = new SpeechSynthesisUtterance(historiaActual.texto);
                                                                                                                                                                        mensaje.lang = 'en-US';
                                                                                                                                                                          mensaje.rate = parseFloat(document.getElementById('velocidad').value);
                                                                                                                                                                            speechSynthesis.speak(mensaje);
                                                                                                                                                                            }

                                                                                                                                                                            function pausarTexto() { speechSynthesis.pause(); }
                                                                                                                                                                            function detenerTexto() { speechSynthesis.cancel(); }

                                                                                                                                                                            // 4. JUEGO DE VOCABULARIO
                                                                                                                                                                            let indicePalabra = 0;

                                                                                                                                                                            function cargarPreguntaJuego() {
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

                                                                                                                                                                                                                                                                    // Iniciar app
                                                                                                                                                                                                                                                                    inicializarLectura();
                                                                                                                                                                                                                                                                    cargarPreguntaJuego();
                                                                                                                                                                                                                                                                    