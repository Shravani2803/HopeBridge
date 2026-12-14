
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
    return (
        <div className="home">
            <nav className="navbar">
                <h2>Hope<span>Bridge</span></h2>
                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#about">About</a>
                    <a href="#campaigns">Campaigns</a>
                </div>
                <div className="nav-buttons">
                    <Link to="/login/patient">Login</Link>
                      <Link to="/admin/login">Admin</Link>
                    <Link to="/register/patient" className="nav-register">
                        Get Started
                    </Link>
                </div>
            </nav>
            <section className="hero" id="home">
                <div className="hero-content">
                    <p className="tagline">TOGETHER, WE CAN MAKE A DIFFERENCE</p>
                    <h1>
                        Small Acts<br />
                        <span>Big Changes</span>
                    </h1>
                    <p className="hero-description">
                        Every contribution brings someone closer to hope.
                        Support individuals in need and help make a
                        meaningful difference in their lives.
                    </p>

                    <div className="hero-buttons">
                        <Link to="/register/donor" className="primary-btn">
                            Start Donating
                        </Link>

                        <Link to="/register/patient" className="secondary-btn">
                            Request Help
                        </Link>
                    </div>
                </div>

                <div className="hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=900"
                        alt="People helping one another"
                    />
                </div>
            </section>
            <section className="about" id="about">
                <p className="tagline">ABOUT HOPEBRIDGE</p>
                <h2>Connecting kindness with those who need it.</h2>
               <p>
                    HopeBridge is a fundraising platform that connects
                    people seeking financial assistance with donors
                    willing to support their causes.
                </p>
            </section>

            <section className="campaign-section" id="campaigns">
                <p className="tagline">MAKE AN IMPACT</p>
                <h2>Every contribution counts.</h2>
                <p>
                    Explore fundraising campaigns and become part
                    of someone's journey towards a better tomorrow.
                </p>
                <Link to="/register/donor" className="primary-btn">
                    Explore Campaigns
                </Link>
            </section>
            <footer>
                <h2>Hope<span>Bridge</span></h2>
                <p>Bringing people together through kindness.</p>
                <p>© 2026 HopeBridge. All rights reserved.</p>
            </footer>

        </div>
    );
}

export default Home;
