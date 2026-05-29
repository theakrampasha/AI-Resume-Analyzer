import { useEffect, useState, memo } from 'react'
import { FaMoon, FaSun } from 'react-icons/fa'
import { Menu } from 'lucide-react'

const Clock = () => {
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <div className='header-card desktop-only'>
        {time.toDateString()}
      </div>
      <div className='header-card desktop-only'>
        {time.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: true,
        })}
      </div>
    </>
  )
}

const Header = memo(({ darkMode, setDarkMode, setShowMobileMenu }) => {
  return (
    <div className='header'>
      <button 
        className="mobile-menu-toggle"
        onClick={() => setShowMobileMenu(prev => !prev)}
        style={{
          background: 'transparent',
          border: 'none',
          color: darkMode ? 'white' : '#1e293b',
          cursor: 'pointer',
          padding: '10px'
        }}
      >
        <Menu size={24} />
      </button>

      <Clock />

      <button
        className='theme-btn'
        onClick={() => setDarkMode(!darkMode)}
      >
        {darkMode ? <FaSun /> : <FaMoon />}
      </button>
    </div>
  )
})

export default Header
