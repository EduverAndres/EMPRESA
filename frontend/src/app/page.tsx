import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Pillars from "@/components/Pillars";
import Services from "@/components/Services";
import Producto from "@/components/Producto";
import Process from "@/components/Process";
import ParaQuien from "@/components/ParaQuien";
import Diferencia from "@/components/Diferencia";
import Nosotros from "@/components/Nosotros";
import Condiciones from "@/components/Condiciones";
import Preguntas from "@/components/Preguntas";
import IATrabajo from "@/components/IATrabajo";
import IAParaTi from "@/components/IAParaTi";
import TechStack from "@/components/TechStack";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

/**
 * Recorrido de la home:
 * 1. Para quién es (el visitante se reconoce).
 * 2. Qué hacemos: disciplinas y servicios.
 * 2b. Inteligencia artificial: cómo trabajamos con ella (en tinta) y qué
 *     construimos con ella para el cliente.
 * 3. Prueba: productos propios (única sección en tinta) y la comparativa.
 * 4. Cómo trabajamos y con qué.
 * 5. Confianza: quiénes somos, misión, visión, condiciones y preguntas.
 * 6. El cierre, con lo que pasa después de escribir.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <ParaQuien />
        <Pillars />
        <Services />
        <IATrabajo />
        <IAParaTi />
        <Producto />
        <Diferencia />
        <Process />
        <TechStack />
        <Nosotros />
        <Condiciones />
        <Preguntas />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
