
import React from "react";

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>Welcome to BlogHub</h1>
        <p>
          A place to share ideas, knowledge and stories
          with the world.
        </p>
      </section>

      <section className="about-content">
        <h2>About Our Application</h2>
        <p>
          BlogHub is a blog management platform where users
          can create, read, update and delete blog posts.
          Our goal is to make sharing information simple.
        </p>
      </section>

      <section className="about-cards">
        <div className="about-card">
          <h2>Our Mission</h2>
          <p>
            To provide a simple platform for sharing
            knowledge and ideas.
          </p>
        </div>

        <div className="about-card">
          <h2>Our Vision</h2>
          <p>
            To build a community where everyone can
            learn and share information.
          </p>
        </div>

        <div className="about-card">
          <h2>Our Features</h2>
          <p>
            Create blogs, edit posts, delete posts,
            view details and explore categories.
          </p>
        </div>
      </section>
    </div>
  );
}

export default About;
