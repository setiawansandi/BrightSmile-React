import React from 'react';
import styles from '../css/servicespage.module.css';
import { Link } from "react-router-dom";

import generalCheckupIcon from '../assets/icons/general-checkup.svg';
import childrenDentistryIcon from '../assets/icons/children-dentistry.svg';
import teethWhiteningIcon from '../assets/icons/teeth-whitening.svg';
import invisalignIcon from '../assets/icons/invisalign.svg';
import dentalImplantsIcon from '../assets/icons/dental-implants.svg';
import veneersIcon from '../assets/icons/veneers.svg';
import hygieneIcon from '../assets/icons/hygiene.svg';
import wisdomToothIcon from '../assets/icons/wisdom-tooth.svg';
import rootCanalIcon from '../assets/icons/root-canal.svg';
import mouthguardIcon from '../assets/icons/mouthguard.svg';
import emergencyIcon from '../assets/icons/emergency.svg';
import orthodonticsIcon from '../assets/icons/orthodontics.svg';

// CTA Icon
import logoIcon from '../assets/icons/logo.svg';

// --- END OF ASSUMED IMPORTS ---

function ServicesPage() {
  return (
    <>
      {/* Service section */}
      <section className={styles.services}>
        <div
          className={`general ${styles['services-container']}`}
        >
          <h1 className={styles['services-title']}>
            Our <span className={styles.highlight}>Services</span>
          </h1>
          <p className={styles['services-subtitle']}>
            From routine checkups to complete smile makeovers, we've got you
            covered
          </p>

          <div className={styles['services-grid']}>
            <div className={styles['service-card']}>
              <img src={generalCheckupIcon} alt="General Check-up Icon" />
              <div className={styles['card-title']}>General Check-up</div>
              <p>
                Comprehensive exam with low-dose imaging to catch issues early
              </p>
            </div>
            <div className={styles['service-card']}>
              <img
                src={childrenDentistryIcon}
                alt="Children's Dentistry Icon"
              />
              <div className={styles['card-title']}>Children's Dentistry</div>
              <p>Gentle, kid-friendly care for healthy, happy smiles</p>
            </div>
            <div className={styles['service-card']}>
              <img src={teethWhiteningIcon} alt="Teeth Whitening Icon" />
              <div className={styles['card-title']}>Teeth Whitening</div>
              <p>Safe professional whitening for noticeably brighter future</p>
            </div>
            <div className={styles['service-card']}>
              <img src={invisalignIcon} alt="Invisalign Icon" />
              <div className={styles['card-title']}>Invisalign</div>
              <p>Clear removable aligners that straighten teeth discreetly</p>
            </div>
            <div className={styles['service-card']}>
              <img src={dentalImplantsIcon} alt="Dental Implants Icon" />
              <div className={styles['card-title']}>Dental Implants</div>
              <p>
                Permanent replacements that look and function like natural teeth
              </p>
            </div>
            <div className={styles['service-card']}>
              <img src={veneersIcon} alt="Veneers Icon" />
              <div className={styles['card-title']}>Veneers</div>
              <p>
                Ultra-thin porcelain shells to fix chips, gaps, and
                discoloration
              </p>
            </div>
            <div className={styles['service-card']}>
              <img src={hygieneIcon} alt="Hygiene Services Icon" />
              <div className={styles['card-title']}>Hygiene Services</div>
              <p>
                Thorough cleaning, scaling, and polish to prevent gum disease
              </p>
            </div>
            <div className={styles['service-card']}>
              <img src={wisdomToothIcon} alt="Wisdom Tooth Removal Icon" />
              <div className={styles['card-title']}>Wisdom Tooth Removal</div>
              <p>Comfortable extractions to relieve pain or crowding</p>
            </div>
            <div className={styles['service-card']}>
              <img src={rootCanalIcon} alt="Root Canals Icon" />
              <div className={styles['card-title']}>Root Canals</div>
              <p>Remove infection, relieve pain, and save the natural tooth</p>
            </div>
            <div className={styles['service-card']}>
              <img src={mouthguardIcon} alt="Mouthguards Icon" />
              <div className={styles['card-title']}>
                Custom Made Mouthguards
              </div>
              <p>Personalized protection for sports or nighttime grinding</p>
            </div>
            <div className={styles['service-card']}>
              <img src={emergencyIcon} alt="Emergency Dental Icon" />
              <div className={styles['card-title']}>Emergency Dental</div>
              <p>Rapid relief for severe pain, breaks, or lost fillings</p>
            </div>
            <div className={styles['service-card']}>
              <img src={orthodonticsIcon} alt="Orthodontics Icon" />
              <div className={styles['card-title']}>Orthodontics</div>
              <p>
                Braces and aligners to straighten teeth and improve your bite
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.cta}>
        <div className={styles["cta-content"]}>
          <img
            src={logoIcon}
            alt="Tooth Icon"
            className={`${styles["tooth-icon"]} ${styles.left}`}
          />

          <div className={styles["cta-text"]}>
            <h2>
              Book Your <span className={styles.highlight}>Visit</span> Today!
            </h2>
            <p>
              Take the first step towards a healthier, brighter, smile today
            </p>
            <Link
              to="/appointment"
              className={`btn-base ${styles["btn-primary2"]}`}
            >
              Book Now
            </Link>
          </div>

          <img
            src={logoIcon}
            alt="Tooth Icon"
            className={`${styles["tooth-icon"]} ${styles.right}`}
          />
        </div>
      </section>
    </>
  );
}

export default ServicesPage;
