import { useEffect, useState } from 'react'

const DelayedLoader = ({ active, delay = 300 }) => {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!active) {
      setVisible(false)
      return undefined
    }

    const timer = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(timer)
  }, [active, delay])

  if (!visible) return null

  return (
    <div className='fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden bg-primary/10' role='progressbar' aria-label='Loading'>
      <div className='h-full w-1/3 animate-[loading-bar_1s_ease-in-out_infinite] rounded-full bg-primary' />
    </div>
  )
}

export default DelayedLoader
