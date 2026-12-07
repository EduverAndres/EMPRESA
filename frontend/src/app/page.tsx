import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Pillars from "@/components/Pillars";
import Services from "@/components/Services";
import Producto from "@/components/Producto";
import Process from "@/components/Process";
import TechStack from "@/components/TechStack";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

/**
 * Recorrido de la home: qué hacemos (disciplinas, servicios), prueba de que
 * funciona (productos propios, única sección en tinta), cómo trabajamos y con
 * qué, y el cierre.
 */
export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Pillars />
        <Services />
        <Producto />
        <Process />
        <TechStack />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
