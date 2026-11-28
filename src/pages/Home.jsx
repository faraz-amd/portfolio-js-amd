import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { experienceData } from '../constants/experienceData';
import { siteConfig } from '../constants/siteConfig';
import { validateContactForm, copyToClipboard } from '../utils/formUtils';

function Home() {
  const [expandedCards, setExpandedCards] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [formMessage, setFormMessage] = useState({ text: '', type: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const revealRefs = useRef([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || !window.IntersectionObserver) {
      revealRefs.current.forEach((el) => {
        if (el) el.classList.add('fade-in');
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fade-in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const toggleCard = (id) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyEmail = async () => {
    const success = await copyToClipboard(siteConfig.email);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setFormMessage({ text: '', type: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMessage({ text: '', type: '' });

    const errors = validateContactForm(formData);

    if (errors.length > 0) {
      setFormMessage({ text: errors.join('. '), type: 'error' });
      return;
    }

    setIsSubmitting(true);

    try {
      // Method 1: Netlify Forms (Primary - works automatically on Netlify)
      const netlifyFormData = new FormData();
      netlifyFormData.append('form-name', 'contact');
      netlifyFormData.append('name', formData.name);
      netlifyFormData.append('email', formData.email);
      netlifyFormData.append('message', formData.message);

      const netlifyResponse = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(netlifyFormData).toString(),
      });

      if (netlifyResponse.ok) {
        setFormMessage({
          text: "Thank you! Your message has been sent via Netlify. I'll get back to you soon.",
          type: 'success',
        });
        setFormData({ name: '', email: '', message: '' });
        setTimeout(() => setFormMessage({ text: '', type: '' }), 5000);
        return;
      }

      // Method 2: EmailJS (Fallback)
      // Uncomment and add your EmailJS credentials when ready
      // const emailJSResponse = await window.emailjs.send(
      //   'YOUR_SERVICE_ID',
      //   'YOUR_TEMPLATE_ID',
      //   {
      //     from_name: formData.name,
      //     from_email: formData.email,
      //     message: formData.message,
      //   },
      //   'YOUR_PUBLIC_KEY'
      // );

      // Method 3: Formspree (Alternative)
      // Uncomment and add your Formspree endpoint when ready
      // const formspreeResponse = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(formData),
      // });

      throw new Error('Primary form submission failed');
    } catch (error) {
      console.error('Form submission error:', error);
      setFormMessage({
        text: 'There was an error sending your message. Please try emailing directly.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="landing-page">
      {/* Hero Section */}
      <section id="home" className="hero">
        <div className="hero-content">
          <div className="hero-copy">
            <div className="hero-badge">
              <span className="status-pulse"></span>
              Available for quality engineering
            </div>
            <h1 className="hero-title">
              Make software
              <span className="gradient-text">fail less often.</span>
            </h1>
            <p className="hero-description">
              I design automation systems that catch defects earlier, reduce
              release risk, and give engineering teams a faster path to confidence.
            </p>
            <div className="hero-actions">
              <Link to="/resume" className="btn btn-primary">
                Experience
              </Link>
              <Link to="/api-test" className="btn btn-secondary">
                Open API lab
              </Link>
            </div>
            <p className="hero-note">
              Selenium <span>/</span> Playwright <span>/</span> API testing{' '}
              <span>/</span> CI/CD
            </p>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number">
                  {siteConfig.stats.yearsExperience}
                </div>
                <div className="stat-label">Years Experience</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">
                  {siteConfig.stats.testingEfficiencyGain}
                </div>
                <div className="stat-label">Testing Efficiency Gain</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">
                  {siteConfig.stats.testCoverageIncrease}
                </div>
                <div className="stat-label">Test Coverage Increase</div>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="system-panel">
              <div className="system-panel-header">
                <div>
                  <span className="system-kicker">RELEASE SIGNAL</span>
                  <strong>Automation core</strong>
                </div>
                <span className="system-status">Online</span>
              </div>
              <div className="system-readout">
                <div className="readout-ring">
                  <span>94</span>
                  <small>confidence</small>
                </div>
                <div className="readout-list">
                  <div><span>Regression</span><strong>Passing</strong></div>
                  <div><span>API contract</span><strong>Stable</strong></div>
                  <div><span>Coverage</span><strong>+50%</strong></div>
                </div>
              </div>
              <div className="system-log">
                <div><span>01</span><code>build / verify</code><b>done</b></div>
                <div><span>02</span><code>suite / playwright</code><b>done</b></div>
                <div><span>03</span><code>ship / evidence</code><b>ready</b></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Profile</span>
            <h2 className="section-title">Engineering confidence into every release.</h2>
          </div>
          <div
            className="about-content reveal"
            ref={(el) => (revealRefs.current[0] = el)}
          >
            <div className="about-text">
              <p>
                I'm Ahmad Faraz, a Senior Test Engineer working across test
                strategy, framework architecture, API validation, and CI/CD.
                My work turns repetitive verification into reliable release signals.
              </p>
              <p>
                I have led automation initiatives that cut manual effort by 70%,
                expanded test coverage by 50%, and helped reduce post-release
                defects. The goal is simple: less guesswork, stronger evidence,
                and faster teams.
              </p>
              <div className="about-highlights">
                <div className="highlight-item">
                  <div className="highlight-icon">01</div>
                  <div>
                    <h3>Performance</h3>
                    <p>70% reduction in manual testing efforts</p>
                  </div>
                </div>
                <div className="highlight-item">
                  <div className="highlight-icon">02</div>
                  <div>
                    <h3>Innovation</h3>
                    <p>Built scalable automation frameworks</p>
                  </div>
                </div>
                <div className="highlight-item">
                  <div className="highlight-icon">03</div>
                  <div>
                    <h3>Quality</h3>
                    <p>25% reduction in post-release issues</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="skills">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Capabilities</span>
            <h2 className="section-title">The systems I build and improve.</h2>
          </div>
          <div className="skills-grid">
            <div
              className="skill-category reveal"
              ref={(el) => (revealRefs.current[1] = el)}
            >
              <h3 className="skill-category-title">Languages</h3>
              <div className="skill-tags">
                <span className="skill-tag">Java</span>
                <span className="skill-tag">JavaScript</span>
                <span className="skill-tag">TypeScript</span>
                <span className="skill-tag">Bash</span>
              </div>
            </div>
            <div
              className="skill-category reveal"
              ref={(el) => (revealRefs.current[2] = el)}
            >
              <h3 className="skill-category-title">Testing Tools</h3>
              <div className="skill-tags">
                <span className="skill-tag">Selenium</span>
                <span className="skill-tag">Playwright</span>
                <span className="skill-tag">Cucumber</span>
                <span className="skill-tag">RestAssured</span>
                <span className="skill-tag">Postman</span>
              </div>
            </div>
            <div
              className="skill-category reveal"
              ref={(el) => (revealRefs.current[3] = el)}
            >
              <h3 className="skill-category-title">DevOps & Tools</h3>
              <div className="skill-tags">
                <span className="skill-tag">CI/CD</span>
                <span className="skill-tag">Git</span>
                <span className="skill-tag">Linux</span>
                <span className="skill-tag">Docker</span>
                <span className="skill-tag">Jenkins</span>
              </div>
            </div>
            <div
              className="skill-category reveal"
              ref={(el) => (revealRefs.current[4] = el)}
            >
              <h3 className="skill-category-title">Methodologies</h3>
              <div className="skill-tags">
                <span className="skill-tag">Agile</span>
                <span className="skill-tag">Test Automation</span>
                <span className="skill-tag">API Testing</span>
                <span className="skill-tag">E2E Testing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience Highlights */}
      <section id="projects" className="experience">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Selected impact</span>
            <h2 className="section-title">Work that changed the release loop.</h2>
          </div>
          <div className="experience-grid">
            {experienceData.map((exp, index) => (
              <div
                key={exp.id}
                className={`experience-card reveal ${
                  expandedCards[exp.id] ? 'is-expanded' : ''
                }`}
                ref={(el) => (revealRefs.current[5 + index] = el)}
              >
                <div className="experience-header">
                  <h3>{exp.title}</h3>
                  <span className="experience-company">{exp.company}</span>
                  <span className="experience-period">{exp.period}</span>
                </div>
                <p className="experience-description">{exp.description}</p>
                {expandedCards[exp.id] && (
                  <div className="experience-details">
                    <ul>
                      {exp.details.map((detail, i) => (
                        <li key={i}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="experience-tags">
                  {exp.tags.map((tag, i) => (
                    <span key={i}>{tag}</span>
                  ))}
                </div>
                <button
                  className="expand-toggle"
                  aria-expanded={expandedCards[exp.id]}
                  onClick={() => toggleCard(exp.id)}
                >
                  {expandedCards[exp.id] ? 'Show Less' : 'Learn More'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Have a release that needs more certainty?</h2>
            <p className="cta-description">
              Send the context: where quality slows down, what keeps failing,
              or what the team needs to automate next.
            </p>
            <div className="cta-actions">
              <Link to="/resume" className="btn btn-primary btn-large">
                View Full Resume
              </Link>
              <button
                className={`btn btn-secondary btn-large ${
                  copied ? 'copied' : ''
                }`}
                title="Copy email to clipboard"
                onClick={handleCopyEmail}
              >
                {copied ? 'Copied!' : 'Copy Email'}
              </button>
            </div>
            <div className="contact-form-wrapper">
              <form
                className="contact-form"
                onSubmit={handleSubmit}
                noValidate
                name="contact"
                method="POST"
                data-netlify="true"
                data-netlify-honeypot="bot-field"
              >
                <input type="hidden" name="form-name" value="contact" />
                <input type="hidden" name="bot-field" />
                <div className="form-group">
                  <label htmlFor="contact-name">Name</label>
                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className={
                      formMessage.type === 'error' && !formData.name
                        ? 'form-error'
                        : ''
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className={
                      formMessage.type === 'error' && !formData.email
                        ? 'form-error'
                        : ''
                    }
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows="5"
                    placeholder="Tell me about your project or inquiry..."
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    className={
                      formMessage.type === 'error' && !formData.message
                        ? 'form-error'
                        : ''
                    }
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
                {formMessage.text && (
                  <div className={`form-message form-${formMessage.type}`}>
                    {formMessage.text}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
