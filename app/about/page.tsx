import Link from "next/link";

const developers = [
  {
    name: "Biniyam Solomon",
    role: "Co-founder & Lead Developer",
    initials: "BS",
    university: "Adama Science and Technology University (ASTU)",
    study: "1st Year Student",
    description:
      "The developer behind the technology and digital experience of Dessie Market. Passionate about technology, programming, and creating digital solutions that make everyday life easier.",
    color: "from-emerald-500 to-teal-700",
    socials: [
      {
        name: "Telegram",
        href: "https://t.me/biniman101",
        label: "Contact Biniyam",
      },
      {
        name: "GitHub",
        href: "https://github.com/bini65",
        label: "GitHub",
      },
      {
        name: "Instagram",
        href: "https://instagram.com/ezaels21",
        label: "Instagram",
      },
    ],
  },
  {
    name: "Miss Tihtna Abebe",
    role: "Co-founder, Ideas & Strategy",
    initials: "TA",
    university: "Dessie Unity University",
    study: "1st Year Pharmacy and Marketing Student",
    description:
      "A creative mind behind the ideas, planning, and direction of Dessie Market. Helping shape the vision, understand customer needs, and turn ideas into a meaningful shopping experience.",
    color: "from-amber-500 to-orange-600",
    socials: [
      {
        name: "Telegram",
        href: "https://t.me/RinaTiya",
        label: "Telegram",
      },
      {
        name: "Instagram",
        href: "https://instagram.com/rinat_iya",
        label: "Instagram",
      },
      {
        name: "TikTok",
        href: "https://www.tiktok.com/@rinatiya",
        label: "TikTok",
      },
    ],
  },
];

const values = [
  {
    icon: "🛍️",
    title: "Easy Shopping",
    description:
      "Making it easier for people to discover products and shop from different local sellers.",
  },
  {
    icon: "🤝",
    title: "Local Connection",
    description:
      "Bringing customers and local businesses closer together through one marketplace.",
  },
  {
    icon: "💡",
    title: "Innovation",
    description:
      "Using technology and fresh ideas to create better everyday shopping experiences.",
  },
  {
    icon: "❤️",
    title: "Made for Dessie",
    description:
      "Building with our community in mind and creating opportunities for local growth.",
  },
];

export default function AboutPage() {
  return (
   <main className="min-h-screen overflow-hidden bg-white dark:bg-transparent text-gray-900 dark:text-gray-100 transition-colors">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#063F32] text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 sm:py-28">
          <span className="inline-flex rounded-full border border-emerald-300/30 bg-emerald-300/10 px-4 py-2 text-sm font-semibold text-emerald-200">
            OUR STORY • OUR PEOPLE • OUR VISION
          </span>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-black leading-tight sm:text-6xl lg:text-7xl">
            More Than Shopping.
            <span className="block text-yellow-400">
              It's About Our Community.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-emerald-100 sm:text-lg">
            Welcome to Dessie Market — a local marketplace with a big vision.
            We are building a digital place where customers and local sellers
            can connect, discover products, and enjoy a simpler shopping
            experience.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/"
              className="rounded-full bg-yellow-400 px-7 py-3.5 font-bold text-emerald-950 transition hover:bg-yellow-300"
            >
              Explore Marketplace →
            </Link>
            <a
              href="#our-team"
              className="rounded-full border border-white/30 px-7 py-3.5 font-bold text-white transition hover:bg-white/10"
            >
              Meet Our Team
            </a>
          </div>

          <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-3">
            {[
              ["01", "Big Vision"],
              ["02", "Founders"],
              ["∞", "Possibilities"],
            ].map(([number, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur"
              >
                <p className="text-2xl font-black text-yellow-400 sm:text-3xl">
                  {number}
                </p>
                <p className="mt-1 text-xs text-emerald-100 sm:text-sm">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
        <div>
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-700">
            Why we started
          </span>

          <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
            A Small Idea.
            <span className="block text-emerald-700">
              A Bigger Dream.
            </span>
          </h2>

          <p className="mt-6 leading-8 text-gray-600">
            Every great idea starts somewhere. Dessie Market began with a
            simple thought: what if finding and buying products from local
            sellers could become easier, more organized, and more convenient?
          </p>

          <p className="mt-4 leading-8 text-gray-600">
            We believe our city deserves modern digital opportunities. Instead
            of making customers search everywhere for what they need, we want
            to bring products, sellers, and shoppers together in one place.
          </p>

          <p className="mt-4 leading-8 text-gray-600">
            This is our contribution to a more connected shopping experience
            for Dessie and, one day, beyond.
          </p>
        </div>

        <div className="relative">
          <div className="rounded-[2rem] bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 p-8 text-white shadow-2xl sm:p-12">
            <div className="text-5xl">🏙️</div>
            <p className="mt-8 text-sm font-bold uppercase tracking-widest text-yellow-300">
              Our hometown. Our inspiration.
            </p>
            <h3 className="mt-3 text-3xl font-black sm:text-4xl">
              For Dessie.
              <br />
              For Our People.
            </h3>
            <p className="mt-5 leading-7 text-emerald-100">
              Supporting local connections, embracing technology, and creating
              new possibilities for our community.
            </p>
            <div className="mt-9 h-1.5 w-20 rounded-full bg-yellow-400" />
          </div>
          <div className="absolute -bottom-5 -right-3 -z-10 h-full w-full rounded-[2rem] bg-yellow-400/40" />
        </div>
      </section>

      {/* MISSION AND VISION */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-gray-100 sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
              🎯
            </div>
            <h3 className="mt-6 text-2xl font-black">Our Mission</h3>
            <p className="mt-4 leading-8 text-gray-600">
              To make shopping more accessible and convenient by connecting
              customers with local sellers through a simple, reliable, and
              user-friendly digital marketplace.
            </p>
          </div>

          <div className="rounded-3xl bg-[#063F32] p-8 text-white shadow-sm sm:p-10">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl">
              🚀
            </div>
            <h3 className="mt-6 text-2xl font-black text-yellow-400">
              Our Vision
            </h3>
            <p className="mt-4 leading-8 text-emerald-100">
              To grow into a trusted Ethiopian digital marketplace, beginning
              with Dessie and creating more opportunities for customers and
              local businesses.
            </p>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            What matters to us
          </span>
          <h2 className="mt-4 text-3xl font-black sm:text-5xl">
            The Values Behind Our Idea
          </h2>
          <p className="mt-5 leading-7 text-gray-500">
            The principles guiding every decision we make as we build Dessie
            Market.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <div
              key={value.title}
              className="group rounded-3xl border border-gray-100 bg-white p-7 transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
            >
              <div className="text-4xl">{value.icon}</div>
              <h3 className="mt-6 text-xl font-extrabold">
                {value.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-500">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section id="our-team" className="bg-[#F5F8F6] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              The people behind the project
            </span>
            <h2 className="mt-4 text-3xl font-black sm:text-5xl">
              Meet Our Founders
            </h2>
            <p className="mt-5 leading-7 text-gray-500">
              Two people, different strengths, and one shared vision for
              building something meaningful for Dessie.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {developers.map((person) => (
              <article
                key={person.name}
                className="overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div
                  className={`bg-gradient-to-br ${person.color} px-8 pb-8 pt-10 text-white`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider">
                      Founding Team
                    </span>
                    <span className="text-4xl">✦</span>
                  </div>

                  <div className="mt-8 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/70 bg-white/20 text-3xl font-black shadow-lg backdrop-blur">
                    {person.initials}
                  </div>

                  <h3 className="mt-6 text-2xl font-black sm:text-3xl">
                    {person.name}
                  </h3>
                  <p className="mt-2 font-semibold text-white/90">
                    {person.role}
                  </p>
                </div>

                <div className="p-8">
                  <div className="rounded-2xl bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Education
                    </p>
                    <p className="mt-2 font-bold text-gray-800">
                      {person.university}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {person.study}
                    </p>
                  </div>

                  <p className="mt-6 text-sm leading-8 text-gray-600">
                    {person.description}
                  </p>

                  <div className="mt-7 border-t border-gray-100 pt-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                      Connect
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {person.socials.map((social) => (
                        <a
                          key={social.name}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800"
                        >
                          {social.name} ↗
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY MESSAGE */}
      <section className="bg-white px-5 py-20 text-center sm:px-8 sm:py-24">
        <div className="mx-auto max-w-4xl">
          <span className="text-4xl">💚</span>
          <h2 className="mt-6 text-3xl font-black sm:text-5xl">
            This Is Just the Beginning.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl leading-8 text-gray-600">
            Dessie Market is more than a website. It is an idea built with
            ambition, teamwork, and a love for our community. We invite
            customers, local sellers, and everyone who believes in this vision
            to be part of the journey.
          </p>

          <p className="mt-6 text-xl font-black text-emerald-800">
            Dessie Market — For Our People. For Our Future.
          </p>

          <Link
            href="/"
            className="mt-9 inline-flex rounded-full bg-emerald-800 px-8 py-4 font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-900"
          >
            Start Exploring →
          </Link>
        </div>
      </section>

      {/* CONTACT */}
      <section className="bg-[#063F32] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 md:flex-row">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-yellow-400">
              Let's talk
            </p>
            <h2 className="mt-3 text-3xl font-black">
              Have an idea or question?
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-emerald-100">
              Want to work with us, become a seller, or share feedback? We
              would love to hear from you.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="https://t.me/DessieMarketSupport"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-yellow-400 px-6 py-3 font-bold text-emerald-950 transition hover:bg-yellow-300"
            >
              Telegram ↗
            </a>
            <a
              href="tel:+251927445254"
              className="rounded-full border border-white/30 px-6 py-3 font-bold text-white transition hover:bg-white/10"
            >
              Call Us ↗
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#042D24] px-5 py-8 text-center text-sm text-emerald-100 sm:px-8">
        <p className="text-lg font-black text-white">DESSIE MARKET</p>
        <p className="mt-2">
          Connecting people. Supporting local businesses. Creating possibilities.
        </p>
        <p className="mt-5 text-xs text-emerald-300/70">
          © 2026 Dessie Market. Built with purpose.
        </p>
      </footer>
    </main>
  );
}
