// All mock data lives here so pages stay presentational.

export const site = {
  name: "STEM Contracting",
  tagline: "From vision to reality",
  address: "47 Ismail Serry St., Smouha, Alexandria",
  phone: "03 4245663",
  mobile: "01028210104",
  whatsapp: "01023692996",
  email: "contact@stem-contracting.com",
};

export const navLinks = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "Projects", to: "/projects" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export const heroSlides = [
  {
    title: "Built with care,\ndelivered on time.",
    text: "STEM Contracting delivers civil, architectural and electrical works\nfrom Alexandria, with the planning that turns a vision into reality.",
    cta: "Explore services",
    to: "/services",
    variant: "crane",
  },
  {
    title: "Civil and\narchitectural, under\none roof.",
    text: "Reinforced concrete, detailed design and finishing from one\naccountable team.",
    cta: "See civil services",
    to: "/services?group=civil",
    variant: "tower",
  },
  {
    title: "Electrical works,\nfrom study to\ncommissioning.",
    text: "ETAP studies, MV/LV installation, testing, maintenance and solar\nenergy.",
    cta: "See electrical services",
    to: "/services?group=electrical",
    variant: "pylon",
  },
];

export const about = {
  title: "Trust is built in actions, not slogans.",
  p1: "Founded in Alexandria in 2021, STEM Contracting set out to become one of the leading construction companies in Egypt and the Middle East.",
  p2: "We treat every project as if it defines who we are, guided by three pillars: quality, commitment and dedication.",
};

export const services = [
  {
    id: "civil",
    title: "Civil & architectural",
    variant: "building",
    items: [
      "Structural and concrete construction",
      "Architectural and detailed design",
      "Interior and exterior finishing",
      "Excavation and infrastructure",
    ],
  },
  {
    id: "electrical",
    title: "Electrical",
    variant: "pylon",
    items: [
      "Studies using ETAP",
      "Installation, commissioning and testing",
      "Technical support and RCA",
      "Maintenance and repair",
      "Renewable energy",
      "Hazardous area inspection",
      "Material supplies",
    ],
  },
];

// Only the structural service has copy in the design; others show title only.
export const serviceDetails = {
  "Structural and concrete construction":
    "We execute all types of reinforced concrete works, including foundations, columns and slabs, using modern techniques and high-quality materials to ensure structural durability and stability.",
};

export const categories = ["All", "Residential", "Commercial", "Service buildings", "Electrical", "Interior", "Other"];

export const categoryVariant = {
  Residential: "building",
  Commercial: "tower",
  "Service buildings": "school",
  Electrical: "pylon",
  Interior: "interior",
  Other: "building",
};

export const steps = [
  { title: "Listen", text: "We understand your needs as if they were our own." },
  { title: "Plan", text: "We plan precisely, because reality isn’t built by accident." },
  { title: "Build", text: "We execute with purpose, to safety and quality standards." },
  { title: "Deliver", text: "We keep our promises, then go beyond them." },
];

// About page: Arabic and English wording of the previous STEM Contracting website.
export const aboutPage = {
  motto: { ar: "من الرؤية إلى الواقع", en: "From Vision to Reality" },
  story: {
    ar: {
      title: "قصتنا",
      before: [
        "نحن في ستيم للمقاولات بدأنا رحلتنا في عام 2021 بشغف كبير وأمل لا ينتهي، نحمل حلمًا واحدًا: أن نصبح من بين أكبر شركات المقاولات في مصر.",
        "منذ اللحظة الأولى، كانت رؤيتنا واضحة — أن نحول الأحلام إلى واقع، ولهذا اخترنا أن تكون رسالتنا:",
      ],
      quote: "من الرؤية إلى الواقع",
      after: "خطونا خطواتنا الأولى بإصرار، ومع كل مشروع كنا نؤمن أكثر بأن النجاح لا يأتي إلا بالتفاني، الجودة، والالتزام.",
    },
    en: {
      title: "Our Story",
      before: [
        "Stem Contracting was founded in 2021, driven by passion, ambition, and a clear vision to become one of the leading construction companies in Egypt.",
        "From the very beginning, our dream was big — and our goal was to turn that vision into reality. That's why we proudly carry the message:",
      ],
      quote: "From Vision to Reality",
      after: "We took our first steps with determination, fueled by commitment, quality, and the belief that success comes through hard work and unwavering dedication.",
    },
  },
  purpose: [
    {
      title: { ar: "الرؤية", en: "Vision" },
      ar: "نرى في كل فكرة فرصة، وفي كل تحدٍ بداية، نؤمن بأن الرؤية لا تكتمل إلا حين تُبنى على أرض الواقع. نسعى لتحويل الطموحات إلى إنجازات ملموسة تصنع فرقًا حقيقيًا في حياة الناس وتترك أثرًا مستدامًا.",
      en: "We see every idea as an opportunity and every challenge as a starting point. We believe that vision only matters when it takes shape in the real world. Our aim is to turn ambition into meaningful achievements that improve lives and leave a lasting impact.",
    },
    {
      title: { ar: "الرسالة", en: "Mission" },
      ar: "نحن لا نكتفي بتنفيذ المشاريع، بل نعيد تعريف طريقة تحقيقها. نبدأ من الرؤية، نفككها، نعيد بنائها بحلول ذكية، ثم نمنحها حياة على أرض الواقع. نعمل لنحوّل الطموحات إلى إنجازات، والمعايير العادية إلى تجارب استثنائية.",
      en: "We don't just execute projects—we redefine how they come to life. We start with vision, deconstruct it, rebuild it through smart solutions, and give it form in the real world. Our mission is to transform ambition into achievement and turn the ordinary into exceptional experiences.",
    },
  ],
  values: [
    {
      ar: { title: "الرؤية تبدأ حيث يتوقف التقليد", text: "نبتعد عن الطرق الجاهزة ونصنع مساراتنا الخاصة." },
      en: { title: "Vision begins where convention ends", text: "We avoid the ready-made. We carve our own path—starting from ideas, not templates." },
    },
    {
      ar: { title: "نُبدع لنُنجز، لا لنُبهر فقط", text: "نُقدّم حلولًا جريئة، لكنها واقعية. نُوازن بين الجمال والوظيفة." },
      en: { title: "We create to deliver, not just to impress", text: "Bold solutions, grounded in reality. Beauty matters, but purpose leads." },
    },
    {
      ar: { title: "الواقع لا يُبنى بالعشوائية", text: "نُتقن التخطيط، والتنفيذ هو لحظة ولادة الرؤية." },
      en: { title: "Reality isn't built by accident", text: "We plan precisely. Execution isn't the end—it's when the vision comes alive." },
    },
    {
      ar: { title: "الثقة تُبنى بالموقف، لا بالشعار", text: "نلتزم بما نقول. نُسلّم ما نعد به. لا نُبالغ، بل نُنجز." },
      en: { title: "Trust is built in actions, not slogans", text: "We say what we do, and do what we say. Underpromise. Overdeliver." },
    },
    {
      ar: { title: "الاستدامة ليست تجميلًا، بل مبدأ تصميم", text: "كل قرار نتخذه يحترم الزمن، ويخدم الإنسان والمكان معًا." },
      en: { title: "Sustainability is not a finish—it's a foundation", text: "Every decision respects time and serves both people and place." },
    },
  ],
  why: {
    ar: {
      title: "لماذا يختاروننا",
      text: [
        "نحن لا نقدم مجرد خدمات، بل نبني شراكات طويلة الأمد مع عملائنا. نؤمن بأن كل مشروع هو قصة نجاح جديدة تُكتب بالتعاون والثقة المتبادلة.",
        "خبرتنا تتجاوز التنفيذ إلى الفهم العميق لاحتياجات عملائنا وتحويل رؤيتهم إلى واقع ملموس يفوق توقعاتهم.",
      ],
    },
    en: {
      title: "Why Choose Us",
      text: [
        "We don't just provide services—we build lasting partnerships with our clients. We believe every project is a new success story written through collaboration and mutual trust.",
        "Our expertise goes beyond execution to deep understanding of our clients' needs, transforming their vision into tangible reality that exceeds expectations.",
      ],
    },
  },
};
