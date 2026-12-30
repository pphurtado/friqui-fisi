# Friqui Fisi

Portal de simulaciones de Física para ESO y Bachillerato, ordenadas por temario. Es una web estática, sin dependencias ni compilación: abre `index.html` en el navegador y funciona, también sin conexión.

| Tema | Simulaciones |
| --- | --- |
| Cinemática | Recta con y sin aceleración, tiro parabólico, movimiento circular |
| Mecánica | Plano inclinado, choques, montaña rusa de energía |
| Ondas | Muelle y MAS, ondas estacionarias, interferencias |
| Óptica | Refracción y reflexión total, lentes, prisma |
| Planetas | Órbitas y Kepler, caída libre en otros mundos, satélites |
| Electricidad y magnetismo | Circuitos, campo eléctrico, partículas en un campo magnético |
| Fluidos y calor | Flotación, gas ideal, equilibrio térmico |
| Física moderna | Efecto fotoeléctrico, átomo de Bohr, desintegración radiactiva |

Cada simulación tiene controles, datos en directo, una explicación breve, dos experimentos y un reto que se corrige solo. **Copiar enlace** guarda los valores de los controles, para que toda la clase abra la misma situación.

## Publicar en GitHub Pages

1. El repositorio tiene que ser público (Settings > General > Danger Zone > Change visibility).
2. En Settings > Pages, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.

## Cambiar el nombre del portal

Edita `nombre` en `js/config.js`: cambia la cabecera, la portada (también las letras que se lanzan), el pie y la pestaña. Actualiza además `<title>` y `og:title` en `index.html`, que son los que leen los buscadores.

## Añadir una simulación

Añade un objeto con `sims.push({ ... })` en el archivo de su tema, dentro de `js/sims/`. Aparece sola en la portada. Lo mínimo:

- `id`, `tema`, `nivel` (posiciones de `niveles` en `js/config.js`), `titulo`, `resumen`
- `params`: controles deslizantes (`min`, `max`, `paso`, `val`, `u`) o listas (`op`)
- `crear(p)`, `paso(s, p, dt)` y `dibuja(s, p, W, H)`: estado inicial, avance y dibujo
- `lecturas(s, p)`: datos que se muestran
- `teoria`, `formulas`, `prueba` y `reto`

## Pruebas

`node tests/simulaciones.test.js` comprueba que la solución de los retos coincide con lo que calcula cada simulación, que se conservan la energía y el momento, y que no hay errores en los extremos de los controles.

## Fuentes tipográficas

Bricolage Grotesque y Atkinson Hyperlegible Next, con licencia SIL Open Font License (en `assets/fonts/`).
