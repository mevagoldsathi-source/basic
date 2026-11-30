import Header from "@/components/Header";
import HeroFx from "@/components/HeroFx";
import Catalog from "@/components/Catalog";
import CartDrawer from "@/components/CartDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import { CONFIG } from "@/lib/config";

function Jaal() {
  const xs = Array.from({ length: 21 }, (_, i) => i * 60);
  return (
    <svg className="jaal" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M0 13h1200" />
        <path d={xs.map(x => `M${x} 13 q15 -11 30 0 q-15 11 -30 0Z`).join(" ")} />
        {xs.map(x => <circle key={x} cx={x + 30} cy="13" r="2.2" />)}
      </g>
    </svg>
  );
}

const HOW = [
  ["01", "The cold-water test", "Drop a few threads in cold water. Real kesar releases a golden-yellow colour slowly, over several minutes, while the threads stay red. Dyed threads bleed red straight away."],
  ["02", "Aroma & taste", "Genuine saffron smells floral, almost like honey and hay, and tastes faintly bitter. If it smells of nothing or tastes sweet, something has been added."],
  ["03", "How to use it", "Soak 8–10 threads in two tablespoons of warm milk or water for 15–20 minutes, then add the whole infusion to your biryani, kheer, kahwa or phirni."]
];
const PILLARS = [
  ["Pampore origin", "Grown on the karewas of Kashmir, the home of Indian saffron."],
  ["Stigma only", "Our Mongra grade is crimson tips alone — no pale style padding the weight."],
  ["Nothing added", "No dyes, no oils, no fillers. Just the thread."],
  ["Sealed fresh", "Packed airtight and away from light, so aroma survives the journey."]
];

export default function Home() {
  return (
    <>
      <Header />
      <main id="top">
        <section className="hero">
          <HeroFx />
          <div className="hero-in">
            <div className="origin reveal"><i></i>Pampore · Kashmir · Harvested each autumn</div>
            <h1 className="reveal">Kashmir’s <em>red gold</em>,<br />picked by hand.</h1>
            <p className="hero-sub reveal">Deep-crimson Mongra and Lacha kesar from the crocus fields of Pampore — dried with care, sealed fresh and delivered straight to your kitchen.</p>
            <div className="hero-cta reveal">
              <a className="btn btn-brass" href="#kesar">Shop kesar</a>
              <a className="btn btn-ghost" href="#purity">How to spot real kesar</a>
            </div>
          </div>
          <div className="scroll-hint" aria-hidden="true"><i></i>Scroll</div>
        </section>

        <section className="section" id="kesar">
          <div className="sec-head">
            <h2>Kashmiri kesar</h2>
            <p>Two grades from one valley. Both are sold by the gram, in sealed packs, so every thread arrives as fragrant as the day it was dried.</p>
          </div>
          <Catalog category="kesar" />
        </section>

        <section className="how" id="purity">
          <div className="section">
            <div className="sec-head">
              <h2>How to know it’s real</h2>
              <p>Saffron is the most adulterated spice in the world. Three things you can check at home, with any brand — including ours.</p>
            </div>
            <div className="how-grid">
              {HOW.map(([n, h, p]) => (
                <div className="how-card" key={n}><span className="how-n">{n}</span><h3>{h}</h3><p>{p}</p></div>
              ))}
            </div>
          </div>
        </section>

        <Jaal />

        <div className="story" id="orchard">
          <div className="section">
            <div>
              <h2>One flower, three threads</h2>
              <p>Each crocus gives only three crimson stigmas, and every one is picked by hand within hours of the flower opening, in the early light of an October morning. It takes well over a hundred thousand flowers to make a single kilo.</p>
              <p>Pampore’s karewa soil and cold, clear autumns are why Kashmiri saffron carries a Geographical Indication tag — and why its colour and aroma are unlike any other.</p>
            </div>
            <div className="pillars" id="promise">
              {PILLARS.map(([b, s]) => <div className="pillar" key={b}><b>{b}</b><span>{s}</span></div>)}
            </div>
          </div>
        </div>

        <section className="section soon-section" id="walnut">
          <div className="sec-head">
            <h2>Walnuts — <em>coming soon</em></h2>
            <p>Our snow-white kernels and thin-shelled inshell walnuts from Kupwara and Sopore are on their way. Kesar comes first.</p>
          </div>
          <Catalog category="walnut" />
        </section>

        <section className="section">
          <div className="founder">
            <blockquote>“Saffron is picked by hand, at dawn, one flower at a time. Mevagold exists so that what leaves my valley reaches you exactly as it left the field.”</blockquote>
            <cite>Founder, Mevagold — Kashmir</cite>
          </div>
        </section>
      </main>

      <footer>
        <div className="foot-in">
          <div><b>Mevagold</b><p>Pure premium meva from Kashmir. Kesar today, walnuts to follow.</p></div>
          <div>
            <b className="foot-h">Shop</b>
            <a href="#kesar">Mongra Kesar</a><a href="#kesar">Lacha Kesar</a><a href="#walnut">Walnuts (soon)</a>
          </div>
          <div>
            <b className="foot-h">Reach us</b>
            {CONFIG.whatsapp && <a href={`https://wa.me/${CONFIG.whatsapp}`}>WhatsApp</a>}
            <a href={`mailto:${CONFIG.contactEmail}`}>Email us</a>
            <a href="#purity">Spot real kesar</a>
          </div>
        </div>
        <div className="foot-note">
          <span>© {new Date().getFullYear()} Mevagold. All rights reserved.</span>
          <span>Made with <span className="heart">♥</span> from Kashmir</span>
        </div>
      </footer>

      <CartDrawer />
      <CheckoutModal />
    </>
  );
}
