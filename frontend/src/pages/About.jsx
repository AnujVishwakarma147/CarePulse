import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { FiZap, FiCompass, FiTarget } from 'react-icons/fi'
import PulseDivider from '../components/PulseDivider'

const features = [
  {
    icon: FiZap,
    title: 'Efficiency',
    desc: 'Streamlined appointment scheduling that fits into your busy lifestyle.'
  },
  {
    icon: FiCompass,
    title: 'Convenience',
    desc: 'Access to a network of trusted healthcare professionals in your area.'
  },
  {
    icon: FiTarget,
    title: 'Personalization',
    desc: 'Tailored recommendations and reminders to help you stay on top of your health.'
  }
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

      <div className='text-center'>
        <span className='font-mono text-xs uppercase tracking-widest text-primary'>Our story</span>
        <p className='font-display text-3xl md:text-4xl text-ink mt-2'>About <span className='italic font-light'>Us</span></p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className='my-14 flex flex-col md:flex-row gap-12 items-center'
      >
        <img className='w-full md:max-w-90 rounded-2xl card-shadow' src={assets.about_image} alt="" />
        <div className='flex flex-col justify-center gap-6 md:w-2/4 text-[15px] text-muted leading-6'>
          <p>Welcome to Prescripto, your trusted partner in managing your healthcare needs conveniently and efficiently. At Prescripto, we understand the challenges individuals face when it comes to scheduling doctor appointments and managing their health records.</p>
          <p>Prescripto is committed to excellence in healthcare technology. We continuously strive to enhance our platform, integrating the latest advancements to improve user experience and deliver superior service. Whether you're booking your first appointment or managing ongoing care, Prescripto is here to support you every step of the way.</p>
          <div>
            <p className='font-display text-lg text-ink mb-2'>Our Vision</p>
            <p>Our vision at Prescripto is to create a seamless healthcare experience for every user. We aim to bridge the gap between patients and healthcare providers, making it easier for you to access the care you need, when you need it.</p>
          </div>
        </div>
      </motion.div>

      <PulseDivider className='my-4' />

      <div className='text-center my-10'>
        <span className='font-mono text-xs uppercase tracking-widest text-primary'>Why Prescripto</span>
        <p className='font-display text-2xl md:text-3xl text-ink mt-2'>Why choose us</p>
      </div>

      <motion.div
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.2 }}
        className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-20'
      >
        {features.map(({ icon: Icon, title, desc }) => (
          <motion.div
            key={title}
            variants={item}
            className='group bg-white border border-ink/5 rounded-2xl px-8 py-10 flex flex-col gap-4 card-shadow hover:bg-primary hover:-translate-y-2 transition-all duration-500 cursor-pointer'
          >
            <div className='w-12 h-12 rounded-xl bg-bg-tint group-hover:bg-white/15 flex items-center justify-center transition-colors duration-500'>
              <Icon className='text-primary group-hover:text-white text-xl transition-colors duration-500' />
            </div>
            <b className='font-display text-lg text-ink group-hover:text-white transition-colors duration-500'>{title}</b>
            <p className='text-sm text-muted group-hover:text-white/80 transition-colors duration-500'>{desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
export default About;