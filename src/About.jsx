


// import React from "react";
// import "./About.css";

function About() {
  return (
    <div className="about-container">

      {/* Heading */}
      <section className="about-heading">
        <h1>We pioneered the discount broking model in India.</h1>
        <h2>Now, we are breaking ground with our technology.</h2>
      </section>

      <hr />

      {/* Company Information */}
      <section className="about-info">
        <div>
          <h2>Our Story</h2>
          <p>
            Zerodha was founded on 15th August 2010 with
            the goal of breaking all barriers that traders
            and investors face in India in terms of cost,
            support and technology.
          </p>

          <p>
            The name Zerodha is a combination of Zero
            and Rodha, the Sanskrit word for barrier.
          </p>

          <p>
            Zerodha introduced a new way of investing
            through technology, transparency and
            affordable pricing.
          </p>
        </div>

        <div>
          <h2>Our Mission</h2>
          <p>
            To make financial markets more accessible
            and transparent for everyone through
            innovative technology.
          </p>
        </div>
      </section>

      {/* People */}
      <section className="people-section">
        <h1>People</h1>

        <div className="people-grid">

          <div className="people-card">
            <h2>Nithin Kamath</h2>
            <p>Founder & CEO</p>
          </div>

          <div className="people-card">
            <h2>Nikhil Kamath</h2>
            <p>Co-founder & CFO</p>
          </div>

          <div className="people-card">
            <h2>Dr. Kailash Nadh</h2>
            <p>Chief Technology Officer</p>
          </div>

          <div className="people-card">
            <h2>Venu Madhav</h2>
            <p>Chief Operating Officer</p>
          </div>

        </div>
      </section>

      {/* Values */}
      <section className="values-section">
        <h1>Our Philosophy</h1>

        <div className="values-grid">
          <div>
            <h2>Transparency</h2>
            <p>Clear pricing and honest communication.</p>
          </div>

          <div>
            <h2>Customer First</h2>
            <p>Customer interests always come first.</p>
          </div>

          <div>
            <h2>Innovation</h2>
            <p>Building simple and useful technology.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="about-footer">
        <p>© 2026 Zerodha Clone | About Us</p>
      </footer>

    </div>
  );
}

export default About;
