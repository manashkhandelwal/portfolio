import { Nav } from "@/components/nav";
import { Hero3D } from "@/components/hero-3d";
import { Experience3D, Now } from "@/components/experience-3d";
import { About, Footer, Projects, Work } from "@/components/sections";
import { Contact } from "@/components/contact";
import { ChatWidget } from "@/components/chat/chat-widget";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero3D />
        <Now />
        <Experience3D />
        <Work />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
    </>
  );
}
