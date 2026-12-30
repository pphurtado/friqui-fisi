/* Aquí se cambia el nombre del portal. Se usa en la cabecera, la portada, el pie y la pestaña.
   Si lo cambias, actualiza también <title> y las etiquetas og: de index.html (las leen los buscadores). */
window.FF = {
  nombre: 'Friqui Fisi',
  lema: 'Simulaciones de Física para ESO y Bachillerato',
  repo: 'https://github.com/pphurtado/friqui-fisi',
  sims: [],
  niveles: ['2.º y 3.º ESO', '4.º ESO', '1.º Bach', '2.º Bach'],
  temas: [
    { id: 'cinematica', n: 'Cinemática', color: '#E8541C', d: 'Cómo se mueven las cosas, sin preguntar todavía por qué.' },
    { id: 'mecanica', n: 'Mecánica', color: '#1F5FD6', d: 'Fuerzas, choques y energía: el porqué del movimiento.' },
    { id: 'ondas', n: 'Ondas', color: '#00796F', d: 'Vibraciones que viajan, se suman y se anulan.' },
    { id: 'optica', n: 'Óptica', color: '#8238C7', d: 'La luz se dobla, se separa en colores y forma imágenes.' },
    { id: 'planetas', n: 'Planetas', color: '#1B2A57', d: 'La gravedad, desde una piedra que cae hasta una órbita.' },
    { id: 'electricidad', n: 'Electricidad y magnetismo', color: '#F5BE0B', oscuro: true, d: 'Circuitos, cargas y partículas que giran.' },
    { id: 'fluidos', n: 'Fluidos y calor', color: '#0B7FAE', d: 'Por qué flota un barco, aprieta un gas y se enfría el café.' },
    { id: 'moderna', n: 'Física moderna', color: '#CC1B64', d: 'Fotones, átomos y núcleos: lo muy pequeño.' }
  ]
};
