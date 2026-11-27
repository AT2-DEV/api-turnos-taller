// Presenta las diapositivas locales, las preguntas y las referencias del material académico.
'use strict';
const porId = (id) => document.getElementById(id);
let material;
let indice = 0;
function elemento(tipo, texto) { const nodo = document.createElement(tipo); nodo.textContent = texto; return nodo; }
function mostrar(posicion) {
  indice = Math.max(0, Math.min(material.diapositivas.length - 1, posicion));
  const diapositiva = material.diapositivas[indice];
  porId('diapositiva').src = `/material/diapositivas/diapositiva-${String(indice + 1).padStart(2, '0')}.png`;
  porId('diapositiva').alt = `Diapositiva ${indice + 1}: ${diapositiva.titulo}`;
  porId('contador').textContent = `Diapositiva ${indice + 1} de ${material.diapositivas.length}`;
  porId('seleccionarDiapositiva').value = String(indice);
  porId('anterior').disabled = indice === 0;
  porId('siguiente').disabled = indice === material.diapositivas.length - 1;
  history.replaceState(null, '', `#${indice + 1}`);
}
porId('anterior').addEventListener('click', () => { if (material) mostrar(indice - 1); });
porId('siguiente').addEventListener('click', () => { if (material) mostrar(indice + 1); });
porId('seleccionarDiapositiva').addEventListener('change', (evento) => { if (material) mostrar(Number(evento.target.value)); });
document.addEventListener('keydown', (evento) => {
  if (!material || evento.target.closest('input,textarea,select,button,a,summary') || evento.altKey || evento.ctrlKey || evento.metaKey) return;
  if (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight') { evento.preventDefault(); mostrar(indice + (evento.key === 'ArrowRight' ? 1 : -1)); }
});
porId('pantallaCompleta').addEventListener('click', async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { porId('pantallaCompleta').textContent = 'Usa F11 para pantalla completa'; }
});
async function iniciar() {
  try {
    const respuesta = await fetch('/material/presentacion.json');
    if (!respuesta.ok) throw new Error('Presentación no disponible');
    material = await respuesta.json();
    porId('seleccionarDiapositiva').replaceChildren(...material.diapositivas.map((diapositiva, i) => { const opcion = elemento('option', `${i + 1}. ${diapositiva.titulo}`); opcion.value = String(i); return opcion; }));
    porId('revision').replaceChildren(...material.revision.map((texto) => elemento('li', texto)));
    porId('preguntas').replaceChildren(...material.preguntas.map((pregunta) => { const detalle = document.createElement('details'); detalle.append(elemento('summary', pregunta.pregunta), elemento('p', pregunta.respuesta)); return detalle; }));
    porId('referencias').replaceChildren(...material.referencias.map((referencia) => { const item = document.createElement('li'); const enlace = elemento('a', referencia.titulo); enlace.href = referencia.url; item.append(enlace); return item; }));
    const numero = Number(location.hash.slice(1)); mostrar(Number.isInteger(numero) && numero > 0 ? numero - 1 : 0);
  } catch {
    porId('errorCarga').hidden = false;
    porId('errorCarga').textContent = 'No se pudo cargar la presentación. Comprueba que el servidor esté iniciado y recarga esta página.';
  }
}
iniciar();
