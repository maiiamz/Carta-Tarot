# Carta-Tarot
Código para el proyecto final de web en el cual creo una carta del tarot tematizada en el género musical metal incluyendo interacciónes con mouse, scroll y click.
----------------
Tu carta en una frase:
Mi carta es una carta del género musical metal y el quien la abra va a poder escuchar un riff de guitarra al dar click en un pentagrama, los ojos de la imagen seguirán al mouse y podrá scrollear para incendiar la carta y ver lo que significa. 


Ficha de tu carta: 
Género: Metal
Traits: Diseño caótico “satánico” de una calavera, va a tener un pentagrama en el fondo el cual va a brillar según el beat de la música. Colores obscuros y tiene un aire pesado como de objeto para ritual.
Historia: Esta carta es como de ritual, al mover el cursor, la calavera te observa; al tocar el pentagrama, el riff despierta y el brillo late con cada golpe. Para ver el mensaje el usuario tiene que scrollear lo cual va a hacer que la carta se incendie y cambie.
Desafío: Lograr que la carta se incendie con el scroll de manera sincronizada y pueda volver a cambiar al diseño principal al volver a scrollear (loop).


Sistema visual: 
Paleta de colores: 

Estos colores los escogí ya que son colores bastante “satánicos”. La carta va a tener un fondo negro con el craneo blanco en medio. El color rojo es cuando el pentagrama está encendido y el otro menos saturado es cuando está apagado. El amarillo es para agregar detalles que contrasten y le den más vida a la carta.


Tipografía: 
Para este proyecto estoy escogiendo tipografías que sean del estilo gótico ya que mucho del satanismo y parecidos provienen de la edad media y sobre todo el metal se inspira mucho en eso.
Kyrios: https://fonts.adobe.com/fonts/at-kyrios (título)
Gothiks: https://fonts.adobe.com/fonts/gothiks (texto)
Basilea: https://fonts.adobe.com/fonts/jetsam-collection (títiulo)


Storyboard de 3 cuadros: postal → “Entrar” → landing.


Interacción: 
Primero que nada los ojos del cráneo van a seguir al mouse, la segunda interacción sería que al momento de dar click en el pentagrama este saca un riff y empieza a brillar/pulsar al ritmo de la música. Finalmente la última interacción sería que al scrollear la carta se prende en llamas y cambia de la imágen a lo que significa para el usuario; y si vuelve a scrollear se regresa a como estaba al inicio y así sucesivamente.


Lista de assets tentativa: modelos, texturas, música y SFX.
Música: 
Slipknot (duality)
Korn
Rammstein


SFX: 
Fuego

## Bitácora de IA

Herramienta: Claude (Anthropic).

| Fecha | Qué consulté | Qué acepté | Qué descarté y por qué |
|---|---|---|---|
| 28/11 | Planeación a partir de mi storyboard | La estructura en tres momentos | — |
| 01/12 | Primera versión completa | La carta en 3D y el fuego | — |
| 02/12 | Revisión contra la rúbrica | Empezar desde 0 | Los 5 objetos con nota y el playlist, porque repetían la mecánica del ejemplo de nu-metal |
| 02/12 | Esqueleto separado en archivos | La división en archivos y la transición de fuego | Los capítulos narrados: preferí que la carta contara un momento, no una trama |
| 02/12 | Concierto con slam de ritmo (idea mía) | El juego de ritmo, el público con instancing, la letra que se revela y el boleto | La versión con 5 objetos clicables |
| 03/12 | Errores de instalación (GSAP) y carga de la carta en PNG | La ruta en `config.js` y la transparencia en el shader | — |
| 03/12 | Ajustar la canción sin editar el mp3 | `inicioCancion` / `finCancion` desde el código y el modo calibrar para medir bpm y tiempos | Cortar el mp3 en Audacity, por falta de tiempo |
| 03/12 | Quemar la carta con scroll y los 4 modelos de la banda | La timeline pausada que mueve el scroll y los modelos configurables en `MODELOS` | Que el scroll también hiciera la caída: la dejé automática |
| 03/12 | Tipografías de Adobe Fonts (Kyrios y Gothiks) | Las variables de peso en `:root` y Space Mono para la interfaz | La itálica en la letra, porque Gothiks Light no la tiene |


## Créditos
Korn - Blind del album *Korn* (1994) - https://youtu.be/SGK00Q7xx-s?si=vN_6bt90neoEskek
© 1994 Immortal Records / Epic Records. Todos los derechos reservados. No es de licencia libre: se usa solo con fines educativos, en un proyecto escolar sin distribución comercial.

Bass Guitar - Zsky (Dec 1, 2022) - https://poly.pizza/m/ByBoHTCdYZ
Creative Commons Attribution

Drum Set - Zsky (Dec 1, 2022) - https://poly.pizza/m/qWU9Q4flfQ
Creative Commons Attribution

Electric guitar - jeremy (Oct 21, 2017) - https://poly.pizza/m/0hg94uOO-sS
Creative Commons Attribution

Guitar Amp - Poly by Google (Oct 10, 2017) - https://poly.pizza/m/3FiWjHDj0Zf
Creative Commons Attribution
