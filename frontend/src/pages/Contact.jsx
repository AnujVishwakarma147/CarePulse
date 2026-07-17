import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { toast } from 'react-toastify'
import {
  FiArrowRight,
  FiBriefcase,
  FiCheckCircle,
  FiClock,
  FiMail,
  FiMapPin,
  FiMessageSquare,
  FiPhone,
  FiSend,
} from 'react-icons/fi'

const fieldClass =
  'w-full rounded-md border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/10'

const contactCards = [
  {
    icon: FiPhone,
    title: 'Care desk',
    desc: '(000) 000-0000',
    meta: 'Mon-Sat, 10:00 AM - 9:00 PM',
  },
  {
    icon: FiMail,
    title: 'Email support',
    desc: 'greatstackdev@gmail.com',
    meta: 'Replies within 24 hours',
  },
  {
    icon: FiMapPin,
    title: 'Office',
    desc: '00000 Willms Station, Suite 000',
    meta: 'Washington, USA',
  },
]

const helpTopics = ['Appointment changes', 'Doctor availability', 'Account support', 'Partnerships']

const responseSteps = [
  'Message received',
  'Care team review',
  'Follow-up shared',
]

const supportStats = [
  { value: '24h', label: 'response target' },
  { value: '6 days', label: 'care desk open' },
  { value: '3 ways', label: 'to reach us' },
]

const Contact = () => {
  const handleSubmit = (event) => {
    event.preventDefault()
    event.currentTarget.reset()
    toast.success('Message received. Our care team will contact you soon.')
  }

  return (
    <main className='py-8 sm:py-10'>
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className='rounded-2xl border border-ink/10 bg-white p-5 card-shadow sm:p-8 lg:p-10'
      >
        <div className='mb-8 text-center'>
          <span className='inline-flex items-center gap-2 rounded-full bg-bg-tint px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary'>
            <FiMessageSquare /> Contact
          </span>
          <h1 className='mt-5 text-3xl font-bold leading-tight text-ink sm:text-4xl lg:text-5xl'>
            Contact Prescripto support
          </h1>
        </div>

        <div className='grid gap-8 lg:grid-cols-[380px_1fr] lg:items-center'>
          <div className='relative mx-auto h-75 w-full max-w-95 overflow-hidden rounded-xl bg-bg-tint card-shadow lg:mx-0'>
            <img
              className='h-full w-full object-cover object-left'
              src={assets.contact_image}
              alt='Prescripto care support'
            />
            <div className='absolute left-4 top-4 rounded-lg bg-white/90 px-3 py-2 text-xs font-semibold text-primary shadow-sm backdrop-blur'>
              Care team online
            </div>
          </div>

          <div>
            <p className='max-w-2xl text-base leading-7 text-muted'>
              Reach our team for appointment help, provider questions, account support, or partnership requests.
            </p>

            <div className='mt-6 grid gap-3 sm:grid-cols-3'>
              {supportStats.map((item) => (
                <div key={item.label} className='rounded-lg border border-ink/10 bg-bg/60 p-4'>
                  <p className='text-2xl font-bold text-ink'>{item.value}</p>
                  <p className='mt-1 text-xs font-medium text-muted'>{item.label}</p>
                </div>
              ))}
            </div>

            <div className='mt-6 rounded-xl border border-primary/15 bg-bg-tint p-4'>
              <div className='flex items-start gap-3'>
                <span className='grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-primary'>
                  <FiClock />
                </span>
                <div>
                  <p className='text-sm font-semibold text-ink'>Care desk hours</p>
                  <p className='mt-1 text-sm leading-6 text-muted'>Mon to Sat, 10:00 AM - 9:00 PM</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <section className='my-8 grid gap-4 md:grid-cols-3'>
        {contactCards.map(({ icon: Icon, title, desc, meta }, index) => (
          <motion.a
            key={title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            viewport={{ once: true, amount: 0.2 }}
            href={title === 'Care desk' ? 'tel:0000000000' : title === 'Email support' ? 'mailto:greatstackdev@gmail.com' : undefined}
            className='group rounded-xl border border-ink/10 bg-white p-5 card-shadow transition hover:-translate-y-1 hover:border-primary/30 hover:bg-bg/70'
          >
            <div className='flex items-start justify-between gap-4'>
              <span className='grid h-11 w-11 place-items-center rounded-lg bg-bg-tint text-primary transition group-hover:bg-primary group-hover:text-white'>
                <Icon />
              </span>
              <FiArrowRight className='mt-3 text-muted transition group-hover:translate-x-1 group-hover:text-primary' />
            </div>
            <h2 className='mt-5 text-base font-bold text-ink'>{title}</h2>
            <p className='mt-2 wrap-break-word text-sm font-semibold text-ink'>{desc}</p>
            <p className='mt-1 text-sm text-muted'>{meta}</p>
          </motion.a>
        ))}
      </section>

      <section className='grid gap-6 lg:grid-cols-[1.2fr_0.8fr]'>
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          onSubmit={handleSubmit}
          className='rounded-xl border border-ink/10 bg-white p-5 card-shadow sm:p-7'
        >
          <div className='flex flex-col gap-3 border-b border-ink/10 pb-5 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>Send message</p>
              <h2 className='mt-2 text-2xl font-bold text-ink'>Tell us what you need</h2>
            </div>
            <span className='inline-flex w-fit items-center gap-2 rounded-md bg-bg-tint px-3 py-2 text-sm font-semibold text-primary'>
              <FiClock /> 24h response target
            </span>
          </div>

          <div className='mt-6 grid gap-4 md:grid-cols-2'>
            <label className='grid gap-1.5 text-sm font-medium text-ink'>
              Full name
              <input required className={fieldClass} type='text' placeholder='Your name' />
            </label>
            <label className='grid gap-1.5 text-sm font-medium text-ink'>
              Email
              <input required className={fieldClass} type='email' placeholder='you@example.com' />
            </label>
          </div>

          <div className='mt-4 grid gap-4 md:grid-cols-[0.8fr_1.2fr]'>
            <label className='grid gap-1.5 text-sm font-medium text-ink'>
              Topic
              <select required className={fieldClass} defaultValue=''>
                <option value='' disabled>Select topic</option>
                {helpTopics.map((topic) => (
                  <option key={topic} value={topic}>{topic}</option>
                ))}
              </select>
            </label>
            <label className='grid gap-1.5 text-sm font-medium text-ink'>
              Subject
              <input required className={fieldClass} type='text' placeholder='Short summary' />
            </label>
          </div>

          <label className='mt-4 grid gap-1.5 text-sm font-medium text-ink'>
            Message
            <textarea required rows='6' className={`${fieldClass} resize-none`} placeholder='Share the details here' />
          </label>

          <button className='mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20'>
            Send message
            <FiSend />
          </button>
        </motion.form>

        <div className='grid gap-6'>
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className='rounded-xl border border-ink/10 bg-white p-5 card-shadow sm:p-6'
          >
            <p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>Support flow</p>
            <h2 className='mt-2 text-xl font-bold text-ink'>What happens next</h2>

            <div className='mt-5 space-y-4'>
              {responseSteps.map((step, index) => (
                <div key={step} className='flex gap-3'>
                  <span className='grid h-8 w-8 shrink-0 place-items-center rounded-md bg-bg-tint text-sm font-bold text-primary'>
                    {index + 1}
                  </span>
                  <div>
                    <p className='font-semibold text-ink'>{step}</p>
                    <p className='mt-1 text-sm text-muted'>
                      {index === 0 && 'Your request is logged with the care desk.'}
                      {index === 1 && 'The right support member checks the details.'}
                      {index === 2 && 'You receive the next step by email or phone.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className='rounded-xl border border-ink/10 bg-primary-dark p-5 text-white card-shadow sm:p-6'
          >
            <div className='flex items-start gap-3'>
              <span className='grid h-11 w-11 shrink-0 place-items-center rounded-md bg-white/10 text-accent-light'>
                <FiBriefcase />
              </span>
              <div>
                <h2 className='text-xl font-bold'>Careers at Prescripto</h2>
                <p className='mt-2 text-sm leading-6 text-white/70'>
                  Interested in joining the team? Send your profile and preferred role.
                </p>
              </div>
            </div>
            <a
              href='mailto:greatstackdev@gmail.com?subject=Careers%20at%20Prescripto'
              className='mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-primary-dark transition hover:bg-bg-tint'
            >
              Explore jobs
              <FiArrowRight />
            </a>
          </motion.section>
        </div>
      </section>

      <section className='mt-8 grid gap-4 rounded-xl border border-ink/10 bg-white p-5 card-shadow sm:grid-cols-[1fr_1.4fr] sm:p-6'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.16em] text-primary'>Office location</p>
          <h2 className='mt-2 text-xl font-bold text-ink'>Washington care office</h2>
          <p className='mt-3 text-sm leading-6 text-muted'>00000 Willms Station, Suite 000, Washington, USA</p>
          <div className='mt-5 flex items-center gap-2 text-sm font-semibold text-primary'>
            <FiCheckCircle /> Open for scheduled visits
          </div>
        </div>

        <div className='relative min-h-52 overflow-hidden rounded-lg bg-bg-tint'>
          <div className='absolute inset-0 opacity-70 bg-[linear-gradient(#cbdeda_1px,transparent_1px),linear-gradient(90deg,#cbdeda_1px,transparent_1px)] bg-size-[34px_34px]' />
          <div className='absolute left-[18%] top-[54%] h-2 w-[64%] rounded-full bg-primary/20' />
          <div className='absolute left-[18%] top-[51%] h-8 w-8 rounded-full border-4 border-white bg-primary shadow-lg' />
          <div className='absolute right-[16%] top-[46%] grid h-12 w-12 place-items-center rounded-full border-4 border-white bg-accent text-primary-dark shadow-lg'>
            <FiMapPin />
          </div>
        </div>
      </section>
    </main>
  )
}

export default Contact
