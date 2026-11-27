# DESIGN.md · The Book

> Sistema de diseño de la app de la prueba (ledger de sesiones de poker). Referencia obligatoria: toda
> la interfaz sale de aquí. Componentes **shadcn sobre Radix, restilados enteros con estos tokens**:
> ningún valor por defecto de shadcn sobrevive, ni el azul, ni el radio, ni la sombra, ni la forma del
> botón.
>
> Base: la referencia de xAI (canvas casi negro, pills de contorno, un solo sans con tracking negativo).
> Sustituciones de tipografía documentadas en su sección.

## Esencia

Un libro de cuentas que se lee como un cuaderno de laboratorio. Tres palabras: **preciso, oscuro, sin
adornos**.

Lo que transmite: que los números están comprobados y que nadie ha venido a decorar. Nada de fieltro,
ni naipes, ni fichas, ni degradados, ni una sola sombra. El peso lo llevan la tipografía y el filete de
1 px.

## Color

Canvas casi negro, texto blanco y **un solo acento semántico**: el naranja del atardecer para lo que
pierde y para los errores. El resto de la paleta de la referencia (violeta, twilight, breeze) no se usa
aquí: existe para ilustraciones, y esta app no tiene ilustraciones.

| Token CSS | Valor | Uso | Contraste |
|---|---|---|---|
| `--canvas` | `#0a0a0a` | Único fondo de la app | |
| `--canvas-card` | `#191919` | Relleno de tarjetas y diálogos | |
| `--canvas-soft` | `#1a1c20` | Inputs, hover de navegación, tooltips | |
| `--hairline` | `#212327` | Filetes de 1 px. **La única elevación** | 1.26:1 (estructural) |
| `--ink` | `#ffffff` | Texto principal, titulares, importes a favor | 19.8:1 sobre canvas (AAA) |
| `--body` | `#dadbdf` | Cuerpo | 14.31:1 (AAA) |
| `--mute` | `#8f9399` | Texto secundario y etiquetas | 6.41:1 canvas · 5.69:1 tarjeta (AA) |
| `--sunset` | `#ff7a17` | Pérdidas, errores y destructivo. Nada más | 7.59:1 (AAA) |
| `--border-button` | `rgba(255,255,255,.25)` | Borde de las pills de contorno | |

**Un ajuste sobre la referencia:** usa `#7d8187` para el texto apagado, que sobre tarjeta da 4.49:1 y
se queda a una centésima de AA. Aquí sube a `#8f9399`, 5.69:1. Los contrastes están calculados, no
estimados.

**Regla del acento:** el naranja aparece solo en tres sitios: la pérdida de un jugador, el mensaje de
error y el botón de borrar. Si un elemento no es ninguna de esas tres cosas, va en blanco, en cuerpo o
en mute.

## Tipografía

Dos caras, y el contraste entre ellas es la voz entera.

| Familia | Rol |
|---|---|
| **Geist** 400, nunca bold | Todo el texto: titulares, cuerpo, botones, tablas. Sustituto documentado de Universal Sans |
| **Geist Mono** 400, mayúsculas, tracking positivo | Eyebrows, etiquetas, cabeceras de tabla y contadores. Lee como un comentario de código |

Autoalojadas con `next/font` (`geist`, `geist-mono`), sin peticiones a Google en ejecución.

**El peso 400 es la regla, no una preferencia.** La jerarquía la hacen el tamaño y el tracking, nunca la
negrita, y el tracking negativo de los tamaños grandes es lo que da el aire preciso. Si vuelve a neutro,
se pierde el carácter.

### Escala

| Token | Tamaño / línea | Tracking | Uso |
|---|---|---|---|
| `display-lg` | 72 / 72 | -1.8px | Portada |
| `display-md` | 48 / 48 | -1.2px | Titular de pantalla |
| `display-sm` | 32 / 36 | -0.6px | Titular de tarjeta |
| `display-xs` | 20 / 28 | 0 | Titular en línea |
| `body-lg` | 18 / 28 | 0 | Párrafo de entrada |
| `body` | 16 / 24 | 0 | Cuerpo |
| `body-sm` | 14 / 20 | 0 | Tablas y formularios |
| `caption-mono` | 14 / 20 | +1.4px, mayúsculas | Eyebrow de sección |
| `caption-mono-sm` | 12 / 16 | +1.2px, mayúsculas | Etiqueta pequeña, métricas |
| `button` | 14 / 20 | 0 | Etiqueta de botón |

Los importes, en Geist Mono con cifras tabulares y cero barrado, o las columnas bailan:

```css
.num { font-family: var(--font-mono); font-variant-numeric: tabular-nums slashed-zero; }
```

## Espaciado, radios y elevación

- Base de **4**: 2, 4, 8, 12, 16, 24, 32, 48, 64.
- Bandas de sección con 64 de aire arriba y abajo. Interior de tarjeta, 24.
- Radios: **8 px en tarjetas e inputs**, **9999 px en todo lo interactivo**, **0 px en bandas a sangre**.
  La pill es el sistema de formas.
- **Cero sombras.** Ni en tarjetas, ni en diálogos, ni en toasts. La elevación la llevan el filete de
  1 px y, como mucho, el relleno `--canvas-soft`.
- Contenedor de 1200 px en las bandas, y 720 de medida de lectura.

## Componentes

**Botón.** Tres formas, y ninguna rellena salvo la principal.
- **Primario**: pill **rellena en blanco**, texto canvas. Escasa a propósito: **una por pantalla**.
- **Secundario**: pill de contorno, fondo transparente, borde `rgba(255,255,255,.25)`, texto blanco. Es
  la forma canónica y la llevan casi todas las acciones.
- **Destructivo**: pill de contorno con texto `--sunset` y borde al 40%. Nunca relleno naranja.
- Estados: hover sube el borde al 40% de blanco y el fondo a `rgba(255,255,255,.04)`; foco con anillo de
  2 px `rgba(255,255,255,.6)` y offset 2; deshabilitado al 40% sin cursor. Alto 36, y 40 en móvil.

**Input y select.** Fondo `--canvas-soft`, borde `--hairline`, radio 8, alto 40, texto blanco y
placeholder en mute. Etiqueta arriba en `caption-mono-sm`. Error: borde y mensaje en `--sunset`, con el
texto exacto que devuelve el servidor.

**Select propio.** Botón con `role="combobox"`, `aria-expanded` y `aria-controls`; la lista sale
debajo con `role="listbox"` y cada opción con `role="option"` y `aria-selected`. El foco se queda
en el botón y la opción activa se marca con `aria-activedescendant`. Teclado: flechas para
moverse (la lista da la vuelta), Inicio y Fin para los extremos, Enter o espacio para elegir,
Escape para cerrar. Clic fuera, cierra. Sin desplegable nativo del navegador.

**Calendario propio.** Botón que abre una rejilla de días: no hay selector de fecha del navegador
ni calendario del sistema. Siete columnas de lunes a domingo, cabecera en `caption-mono-sm`, el
día elegido en blanco sobre canvas y el día de hoy en `--sunset`. Teclado: flechas para mover el
día, Inicio y Fin para los extremos de la semana, Re Pág y Av Pág para el mes, Enter para
elegir, Escape para cerrar. La fecha se guarda siempre como `YYYY-MM-DD`.

**Aviso.** Dos tonos: éxito en blanco sobre `--canvas-soft` con icono de check, error en
`--sunset` con icono de alerta. Se anuncia con `role="status"` o `role="alert"` según el tono, y
el error se borra en cuanto el usuario toca el campo, no cuando vuelve a enviar.

**Progreso.** Icono girando dentro del botón mientras la petición está en marcha, con el botón
deshabilitado, el texto intacto y `aria-busy`. Nunca la palabra «cargando». El giro se detiene con
`prefers-reduced-motion`.

**Tabla, el componente protagonista.** Cabecera en `caption-mono-sm` mayúsculas y mute, cuerpo en
`body-sm`, filetes horizontales de 1 px sin verticales, fila al pasar con `rgba(255,255,255,.03)`.
Importes en mono a la derecha con cifras tabulares. La última columna es el neto: blanco si gana,
`--sunset` si pierde. En móvil colapsa a fichas, no a scroll horizontal.

**Eyebrow.** `caption-mono` en mayúsculas sobre cada titular de sección, separado 12 px. Es la firma del
sistema: cada sección empieza con una etiqueta que parece un comentario de código.

**Contador de métrica.** Cifra en `display-sm` con Geist Mono, etiqueta `caption-mono-sm` debajo. Para el
resumen de la sesión: jugadores, botes, transferencias.

**Selector de idioma.** Dos pills pequeñas, `EN` y `ES`, la activa rellena en blanco. Cabecera, a la
derecha, y cambia **todo** el texto de la pantalla.

**Pastilla de estado.** Abierta: contorno con texto blanco. Cerrada: contorno con texto mute. Nunca un
punto de color solo.

**Estado vacío.** Titular `display-xs`, una línea en mute y una pill de contorno. Sin ilustración, sin
icono grande.

**Diálogo.** Fondo `--canvas-card`, borde `--hairline`, radio 8, **sin sombra**: se separa con el filete
y el fondo más claro. Título `display-xs`, la consecuencia exacta en `body-sm`, y dos pills.

## Movimiento

120 ms, `cubic-bezier(.2,.8,.2,1)`. Se mueven tres cosas y nada más: la pastilla de estado, la fila
nueva al añadir una recompra (8 px y opacidad) y el fundido del cambio de idioma. Nada de contar números
hacia arriba, nada de paralaje, nada de animaciones de entrada. Todo respeta `prefers-reduced-motion`.

## Iconografía

**Lucide** con trazo 1.5, tamaño 16 en línea y 18 en botón, siempre en blanco. Un icono acompaña al
texto, nunca lo sustituye. Prohibido el emoji como icono.

## Voz

Inglés por defecto, español con el interruptor. Frases cortas, sentence case, sin raya larga.

| Situación | Inglés | Español |
|---|---|---|
| Caja descuadrada | The pot does not balance: 1.50 missing. | La caja no cuadra: faltan 1,50. |
| Sesión cerrada | Session closed. Balances settled. | Sesión cerrada. Saldos liquidados. |
| Sin sesiones | No sessions yet. | Todavía no hay sesiones. |
| Confirmar borrado | This deletes the session and its buys. | Esto borra la sesión y sus recompras. |

Los errores dicen qué pasó y qué hacer. Prohibido «algo salió mal».

## Mapeo a shadcn: lo que se sobrescribe

| Variable de shadcn | Valor aquí |
|---|---|
| `--background` | `#0a0a0a` |
| `--foreground` | `#ffffff` |
| `--card` / `--popover` | `#191919` |
| `--card-foreground` | `#ffffff` |
| `--primary` | `#ffffff`, con texto `#0a0a0a` |
| `--secondary` | transparente con borde `rgba(255,255,255,.25)` |
| `--muted` | `#1a1c20` |
| `--muted-foreground` | `#8f9399` |
| `--accent` | `#1a1c20` (hover) |
| `--destructive` | `#ff7a17` |
| `--border` / `--input` | `#212327` |
| `--ring` | `rgba(255,255,255,.6)` |
| `--radius` | `0.5rem` (8 px) |

Cambios sobre el tema por defecto: **el botón deja de ser un rectángulo** y pasa a pill; **se elimina la
sombra** de card, popover, dropdown y dialog; el azul no se usa en ningún sitio; y el foco pasa a blanco
translúcido.

## Qué no hacer

- Modo claro. La app es canvas oscuro y no tiene contrapartida.
- Negritas en titulares: el peso 400 es toda la escala.
- Botones rellenos salvo el primario, y ese uno por pantalla.
- Sombras de cualquier tipo, incluida la del diálogo.
- Degradados, glassmorphism, desenfoques.
- Fieltro verde, naipes, fichas, dados.
- Emojis como iconos.
- Contar números hacia arriba.
- Azul de shadcn en cualquier variante.
- Más de un acento de color: aquí solo hay naranja, y solo para perder y para borrar.
