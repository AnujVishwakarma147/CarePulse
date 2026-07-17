import React from 'react'
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiPhone, FiMail, FiMapPin, FiArrowUpRight, FiShield } from 'react-icons/fi';
import { FaInstagram, FaFacebookF, FaLinkedinIn, FaStethoscope } from 'react-icons/fa';
import PulseDivider from './PulseDivider';

const Footer = () => {
  const navigate = useNavigate();

  const companyLinks = [
    { label: 'Home', to: '/' },
    { label: 'About us', to: '/about' },
    { label: 'All doctors', to: '/doctors' },
    { label: 'Privacy policy', to: '/privacy-policy' },
  ];

  return (
    <footer className='relative w-screen ml-[calc(-50vw+50%)] mr-[calc(-50vw+50%)] mt-28 overflow-hidden bg-primary-dark px-4 text-white sm:px-[10%]'>
      <div className='absolute inset-0 bg-[linear-gradient(135deg,#082b26_0%,#126b62_58%,#0f534d_100%)]' />
      <div className='absolute -left-24 top-0 h-72 w-72 rounded-full border border-white/8' />
      <div className='absolute right-16 top-20 h-44 w-44 rounded-full bg-accent/10 blur-3xl' />

      <div className='relative pt-12 opacity-70'>
        <PulseDivider />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className='relative grid gap-12 py-16 text-sm md:grid-cols-[1.35fr_0.7fr_0.9fr]'
      >
        <div>
          <div className='flex items-center gap-3 mb-5'>
            <div className='flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15'>
              <FaStethoscope className='text-accent-light text-lg' />
            </div>
            <span className='font-display text-xl text-white'>Prescripto</span>
          </div>
          <p className='max-w-xl text-white/66 leading-7'>
            A concierge platform connecting you with verified, board-certified doctors — so booking care feels as easy as booking a table.
          </p>
          <div className='mt-7 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-white/82'>
            <FiShield className='text-accent-light' />
            Privacy-first care
          </div>
          <div className='flex items-center gap-3 mt-7'>
            {[FaInstagram, FaFacebookF, FaLinkedinIn].map((Icon, i) => (
              <a key={i} href="#" className='flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-primary-dark'>
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className='font-display text-lg mb-5 text-white'>Company</p>
          <ul className='flex flex-col gap-3 text-white/64'>
            {companyLinks.map((link) => (
              <li key={link.label} onClick={() => navigate(link.to)} className='flex items-center gap-1.5 hover:text-accent-light transition-colors cursor-pointer w-fit group'>
                {link.label} <FiArrowUpRight className='opacity-0 group-hover:opacity-100 transition-opacity text-xs' />
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className='font-display text-lg mb-5 text-white'>Get in touch</p>
          <ul className='flex flex-col gap-3 text-white/64'>
            <li className='flex items-center gap-3'><span className='grid h-8 w-8 place-items-center rounded-full bg-white/8'><FiPhone className='text-accent-light' /></span> +0-000-000-000</li>
            <li className='flex items-center gap-3'><span className='grid h-8 w-8 place-items-center rounded-full bg-white/8'><FiMail className='text-accent-light' /></span> greatstackdev@gmail.com</li>
            <li className='flex items-center gap-3'><span className='grid h-8 w-8 place-items-center rounded-full bg-white/8'><FiMapPin className='text-accent-light' /></span> Available worldwide</li>
          </ul>
        </div>
      </motion.div>

      <div className='relative border-t border-white/10'>
        <p className='py-6 text-xs text-center text-white/50 font-mono tracking-wide'>© 2026 PRESCRIPTO — ALL RIGHTS RESERVED</p>
      </div>
    </footer>
  )
}

export default Footer;
