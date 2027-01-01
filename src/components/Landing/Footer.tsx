
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
} from "react-icons/fa";

import { FaXTwitter, FaTiktok } from "react-icons/fa6";
import { Link } from "react-router-dom";

const linkStyle =
  "transition-colors duration-200 hover:text-white";

const phoneNumbers = [
  "+2347017398051",
  "+2347067537998",
  "+2348139713568",
];
export default function Footer() {
  return (
    <footer className="bg-[#17324D] text-white">
      <div className="mx-auto max-w-7xl px-6 py-20">
        {/* Brand */}
        <div className="text-center">
          <h2 className="text-4xl font-bold tracking-wide">
            Crafftikloop
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/70">
            Connecting trusted professionals with clients across Nigeria.
          </p>
        </div>

        {/* Links */}
        <div className="mt-20 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">

          {/* Company */}
          <div>
            <h3 className="mb-6 text-xl font-semibold">Company</h3>

            <ul className="space-y-4 text-white/70">
              <li><Link to="/about" className={linkStyle}>About Us</Link></li>
              <li><Link to="/contact" className={linkStyle}>Contact Us</Link></li>
              <li><Link to="/faqs" className={linkStyle}>FAQs</Link></li>
              <li><Link to="/privacy-policy" className={linkStyle}>Privacy Policy</Link></li>
              <li><Link to="/terms" className={linkStyle}>Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Professionals */}
          <div>
            <h3 className="mb-6 text-xl font-semibold">Professionals</h3>

            <ul className="space-y-4 text-white/70">
              <li>
                <Link to="/register/professional" className={linkStyle}>
                  Become a Professional
                </Link>
              </li>
              <li><Link to="/verification" className={linkStyle}>Verification Process</Link></li>
              <li><Link to="/success-stories" className={linkStyle}>Success Stories</Link></li>
              <li><Link to="/resources" className={linkStyle}>Professional Resources</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-6 text-xl font-semibold">Services</h3>

            <ul className="space-y-4 text-white/70">
              <li><Link to="/find-professionals" className={linkStyle}>Find Professionals</Link></li>
              <li><Link to="/login" className={linkStyle}>Post a Job</Link></li>
              <li><Link to="/categories" className={linkStyle}>Browse Categories</Link></li>
              <li><Link to="/safety-tips" className={linkStyle}>Safety Tips</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="mb-6 text-xl font-semibold">Follow Us</h3>

            <div className="space-y-4 text-white/70">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 ${linkStyle}`}
              >
                <FaFacebookF size={18} />
                Facebook
              </a>

              <a
                href="https://www.instagram.com/crafftikloop"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 ${linkStyle}`}
              >
                <FaInstagram size={18} />
                Instagram
              </a>

              <a
                href="https://www.linkedin.com/in/crafftik-loop-42b056458/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 ${linkStyle}`}
              >
                <FaLinkedinIn size={18} />
                LinkedIn
              </a>

              <a
                href="https://x.com/Crafftikloop"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 ${linkStyle}`}
              >
                <FaXTwitter size={18} />
                X (Twitter)
              </a>

              <a
                href="https://www.tiktok.com/@crafftikloop"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 ${linkStyle}`}
              >
                <FaTiktok size={18} />
                TikTok
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-20 border-t border-white/10 pt-10 text-center">
          <a
            href="https://www.google.com/maps/search/?api=1&query=Lagos%2C+Nigeria"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/70 hover:text-white"
          >
            Lagos, Nigeria
          </a>

          <p className="mt-2">
            <a
              href="mailto:support@crafftikloop.com.ng"
              className="text-white/70 hover:text-white"
            >
              support@crafftikloop.com.ng
            </a>
          </p>

          <div className="mt-4 flex flex-col items-center gap-2 text-white/70">
            {phoneNumbers.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/\s/g, "")}`}
                className="hover:text-white"
              >
                {phone}
              </a>
            ))}
          </div>

          <p className="mt-10 text-sm text-white/50">
            © 2026 Crafftikloop. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
