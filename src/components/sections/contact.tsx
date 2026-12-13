"use client";

import SectionTitle from "@/components/ui/section-title";
import Magnetic from "@/components/ui/magnetic";
import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, Phone, MapPin, Send, Copy, Check, Download } from "lucide-react";
import { GithubIcon, LinkedInIcon } from "@/components/ui/social-icons";
import { usePortfolio } from "@/lib/portfolio-context";

export default function ContactSection() {
  const { data } = usePortfolio();
  const { personalInfo, socialLinks } = data;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const copyEmail = async () => {
    await navigator.clipboard.writeText(personalInfo.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, subject, message } = form;
    const mailtoLink = `mailto:${personalInfo.email}?subject=${encodeURIComponent(subject || `Message from ${name}`)}&body=${encodeURIComponent(`Hi ${personalInfo.name.split(" ")[0]},\n\n${message}\n\nBest regards,\n${name}\n${email}`)}`;
    window.location.href = mailtoLink;
  };

  const contactItems = [
    {
      icon: Mail,
      label: "Email",
      value: personalInfo.email,
      href: `mailto:${personalInfo.email}`,
      copyable: true,
    },
    {
      icon: Phone,
      label: "Phone",
      value: personalInfo.phone,
      href: `tel:${personalInfo.phone}`,
    },
    {
      icon: MapPin,
      label: "Location",
      value: personalInfo.location,
      href: "#",
    },
  ];

  return (
    <section id="contact" className="section-padding" aria-label="Contact">
      <div className="container" ref={ref}>
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
        >
          <div className="section-label justify-center">
            <Send className="w-3.5 h-3.5" />
            Contact
          </div>
          <SectionTitle text="Let's Work Together" />
          <div className="divider mx-auto" />
          <p className="section-description mx-auto">
            Have a project, job opportunity, or just want to chat? I&apos;d love to hear from you.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 max-w-5xl mx-auto">
          {/* Left: Info */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="space-y-4">
              {contactItems.map(({ icon: Icon, label, value, href, copyable }) => (
                <div key={label} className="flex items-start gap-4 p-4 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]">
                  <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4.5 h-4.5 text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-0.5">{label}</p>
                    <a
                      href={href}
                      className="text-sm font-semibold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors truncate block"
                    >
                      {value}
                    </a>
                  </div>
                  {copyable && (
                    <button
                      onClick={copyEmail}
                      className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--accent)] hover:bg-[var(--muted)] transition-all"
                      aria-label="Copy email"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Social */}
            <div>
              <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
                Connect on
              </p>
              <div className="flex items-center gap-3">
                <a href={socialLinks.github} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-white hover:bg-gray-800 hover:border-gray-800 transition-all"
                  aria-label="GitHub">
                  <GithubIcon className="w-4 h-4" />
                </a>
                <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-all"
                  aria-label="LinkedIn">
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Resume CTA */}
            <div className="card bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
              <p className="text-sm font-semibold text-[var(--foreground)] mb-2">Looking for my resume?</p>
              <p className="text-xs text-[var(--muted-foreground)] mb-3">Download my latest resume to see my full experience and skills.</p>
              <a href={personalInfo.resumeUrl} download className="btn btn-primary text-xs py-2 px-4">
                <Download className="w-3.5 h-3.5" />
                Download Resume
              </a>
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <form onSubmit={handleSubmit} className="card space-y-5" noValidate>
              <div className="flex items-start gap-3 text-xs text-[var(--muted-foreground)] bg-indigo-500/5 border border-indigo-500/20 rounded-xl px-4 py-3">
                <Mail className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <span>
                  This form opens your email client. For direct contact:{" "}
                  <a href={`mailto:${personalInfo.email}`} className="text-[var(--accent)] hover:underline font-medium">
                    {personalInfo.email}
                  </a>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    className="input"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    className="input"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  className="input"
                  placeholder="What's this about?"
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  className="input resize-none"
                  placeholder="Tell me about your project or opportunity..."
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                />
              </div>

              <Magnetic strength={0.08} className="flex w-full">
                <button type="submit" className="group btn btn-primary w-full py-3 overflow-hidden relative">
                  <span aria-hidden="true" className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:translate-x-[420%] transition-transform duration-1000 ease-out" />
                  <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5 group-hover:rotate-12" />
                  Send Message
                </button>
              </Magnetic>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
