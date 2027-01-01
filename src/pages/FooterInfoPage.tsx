
import { Link, useLocation } from "react-router-dom";

const pages: Record<
  string,
  {
    title: string;
    subtitle: string;
    sections: { heading: string; content: string }[];
    button?: { text: string; link: string };
  }
> = {
  about: {
    title: "About Crafftikloop",
    subtitle:
      "Connecting clients with skilled professionals and creating opportunities across Nigeria.",
    sections: [
      {
        heading: "Who We Are",
        content:
          "Crafftikloop is a platform that connects clients with skilled professionals, making it easier to discover reliable services and create meaningful work opportunities. We bring people, skills, and opportunities together in one place.",
      },
      {
        heading: "Our Mission",
        content:
          "Our mission is to simplify access to professional services by making it easier for clients to find the right people and for professionals to showcase their skills, connect with clients, and grow their businesses.",
      },
      {
        heading: "Our Vision",
        content:
          "We envision a connected community where skills meet opportunities, professionals thrive, and clients can confidently find the expertise they need to get things done.",
      },
    ],
  },

  faqs: {
    title: "Frequently Asked Questions",
    subtitle: "Find answers to common questions about using Crafftikloop.",
    sections: [
      {
        heading: "What is Crafftikloop?",
        content:
          "Crafftikloop connects clients who need services with professionals who offer those services.",
      },
      {
        heading: "How do I find a professional?",
        content:
          "You can explore available service categories and use the platform to connect with professionals.",
      },
      {
        heading: "How can I become a professional?",
        content:
          "Select Become a Professional and complete the registration process.",
      },
      {
        heading: "How do I get help?",
        content:
          "Visit our Contact Us page or email support@talentloop.ng.",
      },
    ],
  },

  "privacy-policy": {
    title: "Privacy Policy",
    subtitle: "How Crafftikloop approaches the privacy of its users.",
    sections: [
      {
        heading: "Information We Collect",
        content:
          "When you use Crafftikloop, you may provide information such as your name, contact details, account information and information related to the services you request or offer.",
      },
      {
        heading: "How Information Is Used",
        content:
          "Information may be used to operate the platform, support communication between users, provide customer support and improve the user experience.",
      },
      {
        heading: "Information Sharing",
        content:
          "Information may be shared when necessary to provide platform services, comply with legal obligations or protect the rights and safety of users.",
      },
      {
        heading: "Your Privacy",
        content:
          "For questions about your personal information or privacy, contact support@talentloop.ng.",
      },
    ],
  },

  terms: {
    title: "Terms & Conditions",
    subtitle: "Important information about using the Crafftikloop platform.",
    sections: [
      {
        heading: "Using Crafftikloop",
        content:
          "By accessing Crafftikloop, you agree to use the platform responsibly and provide accurate information when creating an account or using its services.",
      },
      {
        heading: "User Responsibilities",
        content:
          "Users are expected to communicate respectfully, provide truthful information and comply with applicable laws when using the platform.",
      },
      {
        heading: "Professionals",
        content:
          "Professionals are responsible for the quality, safety and delivery of the services they agree to provide.",
      },
      {
        heading: "Platform Use",
        content:
          "Users must not misuse the platform, interfere with its operation or use it for unlawful activities.",
      },
      {
        heading: "Contact",
        content:
          "If you have questions about these terms, contact support@talentloop.ng.",
      },
    ],
  },

  verification: {
    title: "Verification Process",
    subtitle:
      "Learn about the importance of providing accurate information when joining Crafftikloop.",
    sections: [
      {
        heading: "Why Verification Matters",
        content:
          "Verification helps establish confidence in the information provided by professionals using the platform.",
      },
      {
        heading: "Registration Information",
        content:
          "Professionals should provide accurate personal and professional details during registration.",
      },
      {
        heading: "Review Process",
        content:
          "Any verification checks and approval requirements will follow the procedures communicated by Crafftikloop.",
      },
    ],
    button: {
      text: "Register as a Professional",
      link: "/register/professional",
    },
  },

  "success-stories": {
    title: "Success Stories",
    subtitle:
      "Every connection creates an opportunity for something great.",
    sections: [
      {
        heading: "Skills Meet Opportunities",
        content:
          "Crafftikloop is built to help professionals showcase their skills and connect with people looking for services.",
      },
      {
        heading: "Building Connections",
        content:
          "Every completed job and positive working relationship contributes to a stronger professional community.",
      },
      {
        heading: "Share Your Experience",
        content:
          "Have a Crafftikloop experience you'd like to share? We'd love to hear from you.",
      },
    ],
    button: {
      text: "Contact Us",
      link: "/contact",
    },
  },

  resources: {
    title: "Professional Resources",
    subtitle:
      "Helpful guidance for professionals looking to grow their opportunities.",
    sections: [
      {
        heading: "Build a Strong Profile",
        content:
          "Use clear and accurate information to describe your skills, experience and the services you offer.",
      },
      {
        heading: "Communicate Clearly",
        content:
          "Respond professionally to enquiries and make sure you understand a client's expectations before accepting a job.",
      },
      {
        heading: "Deliver Quality Work",
        content:
          "Be punctual, communicate any changes and aim to deliver work that meets agreed expectations.",
      },
      {
        heading: "Keep Learning",
        content:
          "Continue developing your skills and improving the quality of the services you provide.",
      },
    ],
    button: {
      text: "Become a Professional",
      link: "/register/professional",
    },
  },

  "find-professionals": {
    title: "Find Professionals",
    subtitle:
      "Connect with professionals who can help you get your work done.",
    sections: [
      {
        heading: "Find the Service You Need",
        content:
          "Explore service categories and identify the type of professional you need.",
      },
      {
        heading: "Connect With Professionals",
        content:
          "Create an account to access the client experience and use the available job and communication features.",
      },
    ],
    button: {
      text: "Get Started",
      link: "/login",
    },
  },

  "safety-tips": {
    title: "Safety Tips",
    subtitle:
      "Simple practices that can help create safer and more positive experiences.",
    sections: [
      {
        heading: "Protect Your Personal Information",
        content:
          "Avoid sharing passwords, verification codes or unnecessary sensitive information with other users.",
      },
      {
        heading: "Communicate Clearly",
        content:
          "Discuss the job requirements, expected costs and timeline before work begins.",
      },
      {
        heading: "Be Careful With Payments",
        content:
          "Understand and follow the platform's applicable payment instructions. Keep records of agreed transactions.",
      },
      {
        heading: "Report Concerns",
        content:
          "If you experience suspicious behaviour or have a concern, contact the Crafftikloop support team.",
      },
    ],
    button: {
      text: "Contact Support",
      link: "/contact",
    },
  },
};

export default function FooterInfoPage() {
  const location = useLocation();

  // Get the page name from the current URL.
  const page = location.pathname.replace(/^\/+|\/+$/g, "");
  const content = pages[page];

  if (!content) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-slate-900">
          Page Not Found
        </h1>

        <p className="mt-3 text-slate-600">
          The page you're looking for does not exist.
        </p>

        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-[#17324D] px-6 py-3 font-semibold text-white hover:bg-[#244866]"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-[#17324D] px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-4xl">
          <Link
            to="/"
            className="mb-8 inline-block text-sm text-white/70 hover:text-white"
          >
            ← Back to Home
          </Link>

          <h1 className="text-3xl font-bold md:text-5xl">
            {content.title}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/70 md:text-lg">
            {content.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="space-y-8">
          {content.sections.map((section, index) => (
            <article
              key={index}
              className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <h2 className="text-xl font-bold text-[#17324D]">
                {section.heading}
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                {section.content}
              </p>
            </article>
          ))}
        </div>

        {content.button && (
          <div className="mt-10 text-center">
            <Link
              to={content.button.link}
              className="inline-flex rounded-xl bg-[#17324D] px-8 py-4 font-semibold text-white transition hover:bg-[#244866]"
            >
              {content.button.text}
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
