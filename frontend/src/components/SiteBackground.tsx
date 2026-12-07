/**
 * Fondo global: el esqueleto de la página hecho visible.
 *
 * Cinco líneas verticales marcan las columnas 0, 3, 6, 9 y 12 del contenedor
 * de 76rem. El contenido se alinea con ellas, así que la retícula no es un
 * adorno: es la estructura sobre la que está compuesto todo.
 *
 * Es estático. Se pinta una vez y no cuesta nada durante el scroll.
 */
export default function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-paper">
      <div className="reticula" />
      {/* Punteado solo en la parte alta, como papel milimetrado que se desvanece */}
      <div className="punteado absolute inset-x-0 top-0 h-[90vh] [mask-image:linear-gradient(to_bottom,#000,transparent)]" />
    </div>
  );
}
