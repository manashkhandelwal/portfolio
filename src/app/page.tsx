import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { About, Experience, Footer, Projects, Stats, Work } from "@/components/sections";
import { Contact } from "@/components/contact";
import { ChatWidget } from "@/components/chat/chat-widget";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Work />
        <Experience />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
      <ChatWidget />
    </>
  );
}
