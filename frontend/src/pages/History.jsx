import { useEffect, useMemo } from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import { Mail, Phone, MapPin, GraduationCap, Clock, FileText, History as HistoryIcon } from 'lucide-react'

const History = ({
  darkMode,
  setDarkMode,
  setPage,
  candidates = [],
  refreshData,
  notify,
  showMobileMenu,
  setShowMobileMenu
}) => {
  useEffect(() => {
    if (refreshData) refreshData();
  }, []);

  // 1. Deduplicate by email but ensure we keep all Hired candidates
  const uniqueCandidates = useMemo(() => {
    const map = new Map();
    candidates.forEach(c => {
      if (c.email && c.email !== "Not Found") {
        map.set(c.email.toLowerCase(), c);
      } else if (c.status === 'Hired' || c.is_hired || c.isHired) {
        // Even if email is missing, if they are hired, we want to show them
        map.set(`no-email-${c.id || Math.random()}`, c);
      }
    });
    return Array.from(map.values());
  }, [candidates]);

  // 2. Filter for only Hired candidates
  const hiredCandidates = useMemo(() => uniqueCandidates.filter(c => 
    c.isHired || 
    c.is_hired || 
    (c.status && (c.status.toLowerCase() === 'hired' || c.status.toLowerCase() === 'selected'))
  ), [uniqueCandidates]);

  const openResume = (filename) => {
    if (!filename) return;
    window.open(`http://127.0.0.1:5000/uploads/resumes/${filename}`, '_blank');
  };

  return (
    <div className='app-container'>
      <Sidebar
        setPage={setPage}
        currentPage='history'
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

        <div className='history-page-wrapper'>
          <div className='final-header-card'>
            <div>
              <h1>🏆 Hiring History</h1>
              <p>Record of candidates who have successfully received job offers</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button 
                onClick={() => refreshData && refreshData()}
                style={{
                  padding: '10px 20px',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: '#6366f1',
                  border: '1px solid rgba(99, 102, 241, 0.3)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                🔄 Refresh Data
              </button>
              <div className='workflow-badge'>
                {hiredCandidates.length} Hired
              </div>
            </div>
          </div>

          <div className='history-cards-grid'>
            {hiredCandidates.length > 0 ? (
              hiredCandidates.map((candidate, index) => (
                <div key={index} className='candidate-history-card' style={{
                  background: darkMode ? 'rgba(255, 255, 255, 0.03)' : '#ffffff',
                  border: darkMode ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                  borderRadius: '24px',
                  padding: '25px',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {/* Score Ribbon */}
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    right: '-35px',
                    background: candidate.match_percentage >= 60 ? '#10b981' : '#ff4d6d',
                    color: 'white',
                    padding: '5px 40px',
                    transform: 'rotate(45deg)',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                  }}>
                    {candidate.match_percentage}% Match
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '18px',
                      background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '24px',
                      fontWeight: 'bold'
                    }}>
                      {candidate.name ? candidate.name.charAt(0) : 'C'}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: darkMode ? 'white' : '#1e293b', fontSize: '18px' }}>{candidate.name || 'Unknown Candidate'}</h3>
                      <span style={{ 
                        fontSize: '12px', 
                        color: candidate.status === 'Hired' ? '#10b981' : (darkMode ? '#94a3b8' : '#64748b'),
                        fontWeight: '600'
                      }}>
                        ● {candidate.status || 'Hired'}
                      </span>
                    </div>
                  </div>

                  <div className='card-info-list' style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '14px' }}>
                      <Mail size={16} /> {candidate.email || 'No Email'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '14px' }}>
                      <Phone size={16} /> {candidate.phone || 'N/A'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '14px' }}>
                      <MapPin size={16} /> {candidate.location || 'Remote'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '14px' }}>
                      <GraduationCap size={16} /> {candidate.qualification || 'N/A'}
                    </div>
                  </div>

                  <div style={{ 
                    marginTop: '25px', 
                    paddingTop: '20px', 
                    borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.05)' : '#f1f5f9'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <button 
                      onClick={() => openResume(candidate.resume_path)}
                      style={{
                        background: 'transparent',
                        color: '#6366f1',
                        border: '1px solid #6366f1',
                        padding: '8px 16px',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <FileText size={16} /> View CV
                    </button>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '12px' }}>
                      <Clock size={14} /> Shortlisted
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ 
                gridColumn: '1 / -1', 
                textAlign: 'center', 
                padding: '100px', 
                color: '#64748b',
                background: 'rgba(255,255,255,0.02)',
                borderRadius: '30px',
                border: '1px dashed rgba(255,255,255,0.1)'
              }}>
                <HistoryIcon size={48} style={{ marginBottom: '20px', opacity: 0.3 }} />
                <h3>No Hired Candidates Yet</h3>
                <p>Send an offer letter from the Final Round page to see them here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default History;