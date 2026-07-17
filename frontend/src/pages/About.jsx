import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { FiAward, FiCalendar, FiCheckCircle, FiClock, FiCompass, FiShield, FiTarget, FiUsers, FiZap } from 'react-icons/fi'
import PulseDivider from '../components/PulseDivider'

const stats = [
  { value: '25k+', label: 'patients supported' },
  { value: '100+', label: 'trusted doctors' },
  { value: '12m', label: 'average booking' }
]

const features = [
  {
    icon: FiZap,
    title: 'Efficient booking',
    desc: 'Find the right doctor, compare availability, and reserve a visit without the back-and-forth.'
  },
  {
    icon: FiCompass,
    title: 'Guided choice',
    desc: 'Clear specialties, verified profiles, and useful details help patients choose with confidence.'
  },
  {
    icon: FiTarget,
    title: 'Personal care',
    desc: 'Prescripto keeps appointments, reminders, and health access centered around each patient.'
  }
]

const promises = [
  { icon: FiShield, title: 'Verified network', desc: 'Doctors are presented with focused profile data so patients can quickly understand care fit.' },
  { icon: FiClock, title: 'Less waiting', desc: 'Availability-led booking helps reduce uncertainty before the visit is confirmed.' },
  { icon: FiUsers, title: 'Human support', desc: 'The platform is shaped around real patient workflows, from discovery to follow-up.' }
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 }
}

const About = () => {
  return (
    <div className='py-8'>
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className='relative overflow-hidden rounded-3xl border border-ink/6 bg-white card-shadow'
      >
        <div className='absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(30,145,136,0.14),transparent_34%),linear-gradient(135deg,#ffffff_0%,#f3f7f6_52%,#e4f1ee_100%)]' />
        <div className='absolute right-8 top-8 hidden h-40 w-40 rounded-full border border-primary/10 md:block' />

        <div className='relative grid gap-8 px-6 py-9 md:px-9 lg:grid-cols-[1fr_0.82fr] lg:px-12 lg:py-11'>
          <div className='flex flex-col justify-center'>
            <span className='inline-flex w-fit items-center gap-2 rounded-full border border-primary/10 bg-white/78 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-primary'>
              <FiAward className='text-accent' /> Our story
            </span>
            <h1 className='mt-6 max-w-3xl font-display text-3xl leading-tight text-ink md:text-5xl'>
              Healthcare booking that feels calm, trusted, and premium.
            </h1>
            <p className='mt-5 max-w-2xl text-base leading-7 text-muted'>
              Prescripto connects patients with verified specialists through a clean appointment experience built for speed, clarity, and confidence.
            </p>

            <div className='mt-7 grid max-w-xl grid-cols-3 overflow-hidden rounded-2xl border border-ink/8 bg-white/78'>
              {stats.map((stat) => (
                <div key={stat.label} className='border-r border-ink/8 px-4 py-3.5 last:border-r-0'>
                  <p className='font-display text-xl text-ink md:text-2xl'>{stat.value}</p>
                  <p className='mt-1 text-xs leading-4 text-muted'>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className='relative h-72 overflow-hidden rounded-3xl bg-primary-dark md:h-[22rem] lg:h-[25rem]'>
            <img className='absolute inset-0 h-full w-full object-cover opacity-90' src={assets.about_image} alt='Doctor consulting with a patient' />
            <div className='absolute inset-0 bg-[linear-gradient(180deg,rgba(11,43,38,0.02)_0%,rgba(11,43,38,0.46)_100%)]' />
            <div className='absolute left-5 top-5 rounded-2xl border border-white/18 bg-white/14 px-4 py-3 text-white backdrop-blur-md'>
              <div className='flex items-center gap-2 text-sm font-semibold'>
                <FiCheckCircle className='text-accent-light' /> Verified care
              </div>
              <p className='mt-1 text-xs text-white/70'>Built around patient trust</p>
            </div>
            <div className='absolute bottom-5 right-5 rounded-2xl bg-white px-4 py-3 card-shadow'>
              <p className='font-display text-2xl text-ink'>4.9/5</p>
              <p className='text-xs text-muted'>average care rating</p>
            </div>
          </div>
        </div>
      </motion.section>

      <section className='my-12 grid gap-7 lg:grid-cols-[0.75fr_1.25fr]'>
        <div>
          <span className='font-mono text-xs uppercase tracking-widest text-primary'>Our vision</span>
          <h2 className='mt-3 font-display text-3xl text-ink'>Care access without the friction.</h2>
        </div>
        <div className='grid gap-4 text-sm leading-7 text-muted md:grid-cols-2'>
          <p className='rounded-2xl border border-ink/6 bg-white p-5'>
            We understand how frustrating healthcare scheduling can feel. Prescripto brings doctor discovery, availability, and appointment management into one refined flow.
          </p>
          <p className='rounded-2xl border border-ink/6 bg-white p-5'>
            Our goal is to bridge the gap between patients and healthcare providers, making quality care easier to reach when it matters most.
          </p>
        </div>
      </section>

      <section className='grid gap-5 md:grid-cols-3'>
        {promises.map(({ icon: Icon, title, desc }) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className='rounded-2xl border border-ink/6 bg-white p-5 card-shadow'
          >
            <div className='grid h-10 w-10 place-items-center rounded-xl bg-bg-tint text-primary'>
              <Icon />
            </div>
            <h3 className='mt-4 font-display text-lg text-ink'>{title}</h3>
            <p className='mt-2 text-sm leading-6 text-muted'>{desc}</p>
          </motion.div>
        ))}
      </section>

      <PulseDivider className='my-12' />

      <div className='text-center my-10'>
        <span className='font-mono text-xs uppercase tracking-widest text-primary'>Why Prescripto</span>
        <p className='font-display text-3xl text-ink mt-2'>A better way to book care</p>
      </div>

      <motion.div
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.2 }}
        className='grid grid-cols-1 gap-6 mb-20 md:grid-cols-3'
      >
        {features.map(({ icon: Icon, title, desc }) => (
          <motion.div
            key={title}
            variants={item}
            className='group rounded-2xl border border-ink/6 bg-white px-6 py-7 card-shadow transition-all duration-500 hover:-translate-y-1.5 hover:bg-primary'
          >
            <div className='w-10 h-10 rounded-xl bg-bg-tint group-hover:bg-white/15 flex items-center justify-center transition-colors duration-500'>
              <Icon className='text-primary group-hover:text-white text-xl transition-colors duration-500' />
            </div>
            <b className='mt-5 block font-display text-lg text-ink group-hover:text-white transition-colors duration-500'>{title}</b>
            <p className='mt-3 text-sm leading-6 text-muted group-hover:text-white/78 transition-colors duration-500'>{desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export default About
