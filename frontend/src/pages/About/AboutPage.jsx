import { Link } from "react-router-dom";
import { aboutPage, categoryVariant } from "../../data/siteData";
import { useContent } from "../../content/ContentContext";
import Blueprint from "../../components/ui/Blueprint";
import Button from "../../components/ui/Button";
import Reveal from "../../components/ui/Reveal";

// Gold headings, white cards and fade-ins follow the previous website. Arabic and English are shown together.
const gold = "text-[#D4AF37]";
const card = "rounded-lg bg-white p-6 shadow-md";
const wrapper = "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8";

const Ar = ({ as: Tag = "span", className = "", children }) => <Tag lang="ar" dir="rtl" className={className}>{children}</Tag>;

function Heading({ ar, en }) {
  return (
    <h2 className={`mb-10 text-center text-3xl font-bold ${gold}`}>
      <Ar>{ar}</Ar> • <span>{en}</span>
    </h2>
  );
}

// English on the left and Arabic on the right; Arabic comes first when stacked.
function Bilingual({ render }) {
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div lang="ar" dir="rtl" className="lg:order-2">{render("ar")}</div>
      <div lang="en">{render("en")}</div>
    </div>
  );
}

export default function AboutPage() {
  const { slider, story, projects } = useContent();
  const { motto, purpose, values, why } = aboutPage;

  return (
    <div className="overflow-x-clip bg-gray-100 [font-family:ui-sans-serif,system-ui,sans-serif]">
      <header className="relative bg-ink text-center text-white">
        {slider[0] && <img src={slider[0]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
        <div className="relative px-4 py-24">
          <p className="mb-4 text-lg"><Ar>من نحن</Ar> / About Us</p>
          <h1 className={`text-5xl font-bold md:text-6xl ${gold}`}>STEM Contracting</h1>
          <p className="mt-6 text-xl"><Ar>{motto.ar}</Ar> • {motto.en}</p>
          <a href="#our-story" className="mt-8 inline-flex min-h-12 items-center rounded-lg bg-[#D4AF37] px-8 py-2 font-semibold text-ink">
            <span><Ar>اكتشف قصتنا</Ar> • Discover Our Story</span>
          </a>
        </div>
      </header>

      <section id="our-story" className={`${wrapper} scroll-mt-20`}>
        <Heading ar="قصتنا" en="Our Story" />
        <Reveal className="relative mx-auto mb-12 max-w-3xl">
          <Blueprint variant="crane" photo={story[0]} label="STEM Contracting story" className="h-72 w-full rounded-lg shadow-md" />
          <p className={`absolute right-4 bottom-4 px-5 py-3 text-center ${card}`}>
            <span className={`block text-3xl font-bold ${gold}`}>2021</span>
            <span className="text-sm text-gray-600"><Ar>تأسست</Ar> • Founded</span>
          </p>
        </Reveal>
        <Bilingual
          render={(lang) => {
            const s = aboutPage.story[lang];
            return (
              <Reveal className={card}>
                <h3 className={`mb-4 text-2xl font-semibold ${gold}`}>{s.title}</h3>
                {s.before.map((p) => <p key={p} className="mb-4 leading-8 text-gray-600">{p}</p>)}
                <blockquote className="mb-4 border-s-4 border-[#D4AF37] ps-4 text-xl font-semibold">"{s.quote}"</blockquote>
                <p className="leading-8 text-gray-600">{s.after}</p>
              </Reveal>
            );
          }}
        />
      </section>

      {purpose.map((item) => (
        <section key={item.title.en} className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <Heading {...item.title} />
          <Bilingual render={(lang) => <Reveal className={card}><p className="leading-8 text-gray-600">{item[lang]}</p></Reveal>} />
        </section>
      ))}

      <section className="bg-white">
        <div className={wrapper}>
          <Heading ar="القيم الأساسية" en="Core Values" />
          <ol className="space-y-6">
            {values.map((v, i) => (
              <li key={v.en.title}>
                <Reveal className="rounded-lg bg-gray-100 p-6 shadow-md">
                  <p aria-hidden="true" className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37] font-bold text-ink">{i + 1}</p>
                  <Bilingual
                    render={(lang) => (
                      <>
                        <h3 className={`mb-2 text-lg font-semibold ${gold}`}>{v[lang].title}</h3>
                        <p className="text-gray-600">{v[lang].text}</p>
                      </>
                    )}
                  />
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={wrapper}>
        <Heading ar={why.ar.title} en={why.en.title} />
        <Reveal className="mx-auto mb-12 max-w-3xl">
          <Blueprint variant="building" photo={story[1]} label="STEM Contracting at work" className="h-72 w-full rounded-lg shadow-md" />
        </Reveal>
        <Bilingual
          render={(lang) => (
            <Reveal className={card}>
              {why[lang].text.map((p) => <p key={p} className="mb-4 leading-8 text-gray-600 last:mb-0">{p}</p>)}
            </Reveal>
          )}
        />
        {projects.length > 0 && (
          <ul className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {projects.slice(0, 4).map((p) => (
              <li key={p.id}>
                <Link to={`/projects/${encodeURIComponent(p.id)}`} className="block overflow-hidden rounded-lg bg-white text-center shadow-md hover:shadow-lg">
                  <Blueprint variant={categoryVariant[p.category]} photo={p.photos[0]} label="" className="aspect-[3/2] w-full" />
                  <span className="block p-3 font-semibold">{p.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bg-ink px-4 py-20 text-center text-white">
        <Ar as="h2" className={`text-3xl font-bold ${gold}`}>جاهز لتحويل رؤيتك إلى واقع؟</Ar>
        <p className="mt-3 text-2xl font-semibold">Ready to Turn Your Vision into Reality?</p>
        <p className="mt-4 text-white/85"><Ar>دعنا نبدأ رحلة بناء مستقبل أفضل معًا</Ar> • Let's start building a better future together</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button to="/contact"><span><Ar>تواصل معنا</Ar> • Contact Us</span></Button>
          <Button to="/projects" variant="outline" className="border-white text-white hover:bg-white/15"><span><Ar>مشاريعنا</Ar> • Our Projects</span></Button>
        </div>
      </section>
    </div>
  );
}
