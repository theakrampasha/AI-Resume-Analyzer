import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import UploadSection from '../components/UploadSection'
import StatsCard from '../components/StatsCard'


const Dashboard = ({
  darkMode,
  setDarkMode,
  setPage,
  candidates,
  setCandidates,
  notify,
  clearAllData,
  refreshData,
  showMobileMenu,
  setShowMobileMenu
}) => {
  // Refresh data on mount to ensure stats are accurate
  useEffect(() => {
    if (refreshData) refreshData();
  }, []);

  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jdFile, setJdFile] = useState(null);
  const [resumeFiles, setResumeFiles] = useState([]);

  const handleClearEverything = async () => {
    // This will call the backend and clear the main candidates state
    const success = await clearAllData();
    
    if (success) {
      // Clear local dashboard states only if confirmed and successful
      setJobTitle('');
      setJobDescription('');
      setJdFile(null);
      setResumeFiles([]);
    }
  };

  return (
    
    <div className='app-container'>
    <Sidebar
  setPage={setPage}
  currentPage='dashboard'
darkMode={darkMode}
showMobileMenu={showMobileMenu}
setShowMobileMenu={setShowMobileMenu}
/>


      <div className='main-section'>
        <Header
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setShowMobileMenu={setShowMobileMenu}
        />

        <div className='hero-section'>
          <div>
            <h1>Nikitha Resume Analyzer</h1>
            <p>Upload resumes and analyze candidates instantly</p>
          </div>
          
          <button 
            onClick={handleClearEverything}
            style={{
              padding: '12px 24px',
              background: 'rgba(239, 68, 68, 0.1)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: '12px',
              cursor: 'pointer',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
          >
            🗑️ Clear All Data (System Reset)
          </button>
        </div>

        <div className='stats-grid'>
          <StatsCard
            title='CANDIDATES'
            value={candidates.length}
          />

          <StatsCard
            title='JD INPUT'
            value={jobDescription || jdFile ? '1' : '0'}
          />

          <StatsCard
            title='STATUS'
            value='Ready'
          />
        </div>

        <UploadSection
          darkMode={darkMode}
          candidates={candidates}
          setCandidates={setCandidates}
          setPage={setPage}
          jobTitle={jobTitle}
          setJobTitle={setJobTitle}
          jobDescription={jobDescription}
          setJobDescription={setJobDescription}
          jdFile={jdFile}
          setJdFile={setJdFile}
          resumeFiles={resumeFiles}
          setResumeFiles={setResumeFiles}
          refreshData={refreshData}
        />
      </div>
    </div>
  )
}

export default Dashboard