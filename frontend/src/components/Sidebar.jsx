import { memo } from 'react'
import {
  Upload,
  Users,
  Target,
  History,
  FileCode
} from 'lucide-react'

import logo from '../assets/logo.png'

const Sidebar = memo(({
  setPage,
  currentPage,
  darkMode,
  showMobileMenu,
  setShowMobileMenu
}) => {

  const handlePageSelect = (page) => {
    setPage(page);
    if (window.innerWidth <= 1024) {
      setShowMobileMenu(false);
    }
  };

  return (

    <div className={`sidebar-modern ${darkMode ? 'dark-sidebar' : 'light-sidebar'} ${showMobileMenu ? 'mobile-visible' : ''}`}>

      <div className='logo-box'>

        <div className='logo-square' style={{
          width: '50px',
          height: '50px',
          borderRadius: '12px',
          background: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          padding: '5px'
        }}>
          <img 
            src={logo} 
            alt="Nikitha Logo" 
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            onError={(e) => { 
              e.target.style.display = 'none'; 
              e.target.parentNode.style.background = 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)';
              e.target.parentNode.innerHTML = '<span style="color:white;font-weight:bold">NB</span>';
            }}
          />
        </div>

        <div>

          <h2>
            Nikitha Build Tech
          </h2>

          <p>
            Hiring Platform
          </p>

        </div>

      </div>

      <div className='menu-section'>

        <button
          className={
            currentPage === 'dashboard'
              ? 'menu-btn active-menu'
              : 'menu-btn'
          }
          onClick={() =>
            handlePageSelect('dashboard')
          }
        >

          <Upload size={18} />

          Upload

        </button>

        <button
          className={
            currentPage === 'candidates'
              ? 'menu-btn active-menu'
              : 'menu-btn'
          }
          onClick={() =>
            handlePageSelect('candidates')
          }
        >

          <Users size={18} />

          Candidates

        </button>

        <button
          className={
            currentPage === 'final'
              ? 'menu-btn active-menu'
              : 'menu-btn'
          }
          onClick={() =>
            handlePageSelect('final')
          }
        >

          <Target size={18} />

          Final

        </button>

        <button 
          className={currentPage === 'history' ? 'menu-btn active-menu' : 'menu-btn'}
          onClick={() => handlePageSelect('history')}
        >

          <History size={18} />

          History

        </button>

        <button 
          className={currentPage === 'templates' ? 'menu-btn active-menu' : 'menu-btn'}
          onClick={() => handlePageSelect('templates')}
        >

          <FileCode size={18} />

          Templates

        </button>

      </div>

    </div>
  )
});

export default Sidebar