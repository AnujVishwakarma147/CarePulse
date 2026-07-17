import React from 'react'
import { FiCheckCircle, FiLock, FiMail, FiShield } from 'react-icons/fi'

const sections = [
  {
    id: 'information',
    title: '1. Information we collect',
    body: [
      'We collect the details needed to create your account, manage appointment requests, and support your use of Prescripto.',
      'This may include your name, email address, phone number, profile information, appointment preferences, and booking history.'
    ]
  },
  {
    id: 'use',
    title: '2. How we use your information',
    body: [
      'We use your information to show relevant doctors, confirm bookings, manage your profile, send appointment updates, and improve platform reliability.',
      'We may also use support messages to respond to questions and resolve account or appointment issues.'
    ]
  },
  {
    id: 'sharing',
    title: '3. When information is shared',
    body: [
      'When you book an appointment, necessary booking details may be shared with the selected healthcare provider so they can prepare for your visit.',
      'Prescripto does not sell your personal information.'
    ]
  },
  {
    id: 'security',
    title: '4. Security',
    body: [
      'We use authenticated account access and reasonable technical safeguards to help protect your information.',
      'You are responsible for keeping your login details private and for signing out on shared devices.'
    ]
  },
  {
    id: 'choices',
    title: '5. Your choices',
    body: [
      'You can update your profile information from your account area. You may contact support for privacy-related questions or account help.',
      'If you believe your account has been accessed without permission, contact us as soon as possible.'
    ]
  }
]

const PrivacyPolicy = () => {
  return (
    <div className='py-8 md:py-10'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-8 border-b border-ink/10 pb-7'>
          <span className='inline-flex items-center gap-2 rounded-full bg-bg-tint px-3.5 py-2 font-mono text-[11px] uppercase tracking-widest text-primary'>
            <FiShield /> Privacy Policy
          </span>
          <h1 className='mt-5 font-display text-4xl leading-tight text-ink md:text-5xl'>
            Privacy Policy
          </h1>
          <p className='mt-3 max-w-2xl text-sm leading-7 text-muted'>
            This policy explains how Prescripto handles information when you create an account, book appointments, or contact our support team.
          </p>
          <p className='mt-4 font-mono text-xs uppercase tracking-widest text-muted'>Last updated: July 16, 2026</p>
        </div>

        <div className='grid gap-8 lg:grid-cols-[230px_1fr]'>
          <aside className='lg:sticky lg:top-28 lg:self-start'>
            <div className='rounded-2xl border border-ink/8 bg-white p-4'>
              <p className='font-display text-lg text-ink'>On this page</p>
              <div className='mt-4 flex flex-col gap-2 text-sm text-muted'>
                {sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`} className='rounded-xl px-3 py-2 transition-colors hover:bg-bg-tint hover:text-primary'>
                    {section.title.replace(/^\d+\.\s/, '')}
                  </a>
                ))}
              </div>
            </div>
          </aside>

          <article className='rounded-3xl border border-ink/8 bg-white px-6 py-7 md:px-9 md:py-8'>
            <div className='mb-8 rounded-2xl bg-bg-tint p-5'>
              <div className='flex items-start gap-3'>
                <span className='mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-primary'>
                  <FiLock />
                </span>
                <div>
                  <h2 className='font-display text-xl text-ink'>Simple summary</h2>
                  <p className='mt-2 text-sm leading-7 text-muted'>
                    Prescripto uses your information to run account, booking, support, and appointment features. We keep the policy direct so you can understand the basics without reading a wall of legal text.
                  </p>
                </div>
              </div>
            </div>

            {sections.map((section) => (
              <section key={section.id} id={section.id} className='scroll-mt-28 border-t border-ink/10 py-7 first:border-t-0 first:pt-0'>
                <h2 className='font-display text-2xl text-ink'>{section.title}</h2>
                <div className='mt-4 space-y-4 text-sm leading-7 text-muted'>
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}

            <div className='mt-4 rounded-2xl border border-primary/10 bg-white px-5 py-5'>
              <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
                <div className='flex items-start gap-3'>
                  <FiCheckCircle className='mt-1 text-primary' />
                  <div>
                    <h2 className='font-display text-xl text-ink'>Questions about privacy?</h2>
                    <p className='mt-1 text-sm text-muted'>Our team can help with account or data questions.</p>
                  </div>
                </div>
                <a href='mailto:greatstackdev@gmail.com' className='inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark'>
                  <FiMail /> Contact support
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}

export default PrivacyPolicy
