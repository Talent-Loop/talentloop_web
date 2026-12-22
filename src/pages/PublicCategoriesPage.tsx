
import { Link } from "react-router-dom";
import {
  Droplets,
  Paintbrush,
  Hammer,
  Wind,
  Zap,
  Scissors,
  ArrowRight,
  Search,
} from "lucide-react";

const categories = [
  {
    name: "Plumbing",
    description: "Pipe repairs, leaking taps, installations and other plumbing services.",
    icon: Droplets,
  },
  {
    name: "Painting",
    description: "Interior and exterior painting for homes and workspaces.",
    icon: Paintbrush,
  },
  {
    name: "Carpentry",
    description: "Furniture repairs, woodwork, fittings and custom carpentry.",
    icon: Hammer,
  },
  {
    name: "AC Repair",
    description: "Air conditioning installation, maintenance and repairs.",
    icon: Wind,
  },
  {
    name: "Electrical",
    description: "Electrical installations, wiring, troubleshooting and repairs.",
    icon: Zap,
  },
  {
    name: "Tailoring",
    description: "Clothing alterations, fittings and custom clothing services.",
    icon: Scissors,
  },
];

export default function PublicCategoriesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="bg-[#17324D] px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl">
          <Link
            to="/"
            className="mb-8 inline-block text-sm text-white/70 transition hover:text-white"
          >
            ← Back to Home
          </Link>

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <Search size={30} />
          </div>

          <h1 className="text-3xl font-bold md:text-5xl">
            Explore Our Services
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/70 md:text-lg">
            Find the right professional for your next project.
            Explore our service categories and get connected with skilled
            professionals on CrafftikLoop.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Browse Categories
          </h2>

          <p className="mt-3 text-slate-500">
            Choose a service category to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <article
                key={category.name}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#17324D]/30 hover:shadow-lg"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#17324D]/10 text-[#17324D] transition duration-300 group-hover:bg-[#17324D] group-hover:text-white">
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {category.name}
                </h3>

                <p className="mt-3 min-h-[52px] text-sm leading-6 text-slate-500">
                  {category.description}
                </p>

                <Link
                  to="/login"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#17324D] transition hover:gap-3"
                >
                  Find a Professional
                  <ArrowRight size={17} />
                </Link>
              </article>
            );
          })}
        </div>

        {/* Professional CTA */}
        <div className="mt-16 rounded-3xl bg-[#17324D] px-6 py-12 text-center text-white md:px-12">
          <h2 className="text-2xl font-bold md:text-3xl">
            Are You a Skilled Professional?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-white/70">
            Join CrafttikLoop, showcase your skills and connect with clients
            looking for the services you offer.
          </p>

          <Link
            to="/register/professional"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-[#17324D] transition hover:bg-slate-100"
          >
            Become a Professional
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
