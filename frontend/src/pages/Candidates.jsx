import { useState, useEffect, useMemo } from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import {
  Eye,
  Users,
  Upload,
  History,
  Target,
  Mail,
  Search,
  Timer,
  StopCircle,
  FileText,
  Trash2
} from 'lucide-react'

const Candidates = ({
  candidates,
  setCandidates,
  setPage,
  darkMode,
  setDarkMode,
  templates,
  notify,
  clearUIData,
  clearAllData,
  refreshData,
  showMobileMenu,
  setShowMobileMenu
}) => {
  const [minScore, setMinScore] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isBulk, setIsBulk] = useState(false);
  const [hrEmail, setHrEmail] = useState('heyyakrampasha@gmail.com');
  const [emailSubject, setEmailSubject] = useState("Shortlisting for Potential Opportunities at Nikitha Build Tech");
  const [emailBody, setEmailBody] = useState("");
  
  // NEW STATES FOR TIMER AND RESPONSES
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [viewMode, setViewMode] = useState('initial'); // 'initial' or 'responses'
  const [formResponses, setFormResponses] = useState([]);
  const [isLoadingResponses, setIsLoadingResponses] = useState(false);

  // Timer logic
  useEffect(() => {
    let interval = null;
    if (isTimerActive) {
      interval = setInterval(() => {
        setSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredCandidates = useMemo(() => candidates.filter(
    c => (c.match_percentage || 0) >= minScore
  ), [candidates, minScore]);

  const openResume = (
    filename
  ) => {

    if (!filename) {

      alert(
        'Resume not found'
      )

      return
    }

    window.open(
      `http://127.0.0.1:5000/uploads/resumes/${filename}`,
      '_blank'
    )
  }

  const getScoreStyles = (score) => {
    const isGreen = score >= 60;
    
    // Explicit colors for better contrast
    const color = isGreen 
      ? (darkMode ? '#00ff88' : '#16a34a') // Darker green for light mode
      : (darkMode ? '#ff4d6d' : '#dc2626'); // Darker red for light mode
    
    return {
      color: color,
      borderColor: darkMode ? `${color}99` : `${color}88`, // Stronger border
      backgroundColor: darkMode ? `${color}33` : `${color}20`, // More color depth
      boxShadow: `0 4px 15px ${color}${darkMode ? '55' : '40'}`, // More intense glow
      fontWeight: '800'
    };
  }

  const handleMailClick = (candidate) => {
    setIsBulk(false);
    setSelectedCandidate(candidate);
    const body = templates.googleForm.replace('[Candidate Name]', candidate.name || 'Candidate');
    setEmailBody(body);
    setShowModal(true);
  }

  const handleBulkMailClick = () => {
    if (filteredCandidates.length === 0) {
      notify("No candidates match the current filter.", "error");
      return;
    }
    setIsBulk(true);
    setSelectedCandidate(null);
    const body = templates.googleForm.replace('[Candidate Name]', 'Candidate');
    setEmailBody(body);
    setShowModal(true);
  }

  const confirmSendEmail = async () => {
    try {
      let payload = {
        subject: emailSubject,
        body: emailBody,
        isBulk: isBulk
      };

      if (isBulk) {
        const emails = filteredCandidates.map(c => c.email).filter(e => e);
        if (emails.length === 0) {
          notify("No valid email addresses found.", "error");
          return;
        }
        payload.to = emails;
      } else {
        payload.to = selectedCandidate.email;
      }

      const response = await fetch('http://127.0.0.1:5000/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        notify("Email(s) sent successfully!", "success");
        setShowModal(false);
        // Start the timer after sending email
        setIsTimerActive(true);
        setSeconds(0);
      } else {
        const err = await response.json();
        notify(`Failed to send email: ${err.error || 'Unknown error'}`, "error");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      notify("An error occurred while sending the email.", "error");
    }
  }

  const handleStopTimer = async () => {
    setIsTimerActive(false);
    setIsLoadingResponses(true);
    setViewMode('responses');

    try {
      // First, tell backend to stop accepting
      await fetch('http://127.0.0.1:5000/stop-accepting', { method: 'POST' });
      
      // Then fetch the responses
      const response = await fetch('http://127.0.0.1:5000/fetch-responses');
      if (response.ok) {
        const data = await response.json();
        setFormResponses(data.responses || []);
      } else {
        alert("Failed to fetch responses from Google Form.");
      }
    } catch (error) {
      console.error("Error fetching responses:", error);
      alert("Error connecting to backend to fetch responses.");
    } finally {
      setIsLoadingResponses(false);
    }
  };

  return (

    <div
      className='app-container'
    >

      {/* SIDEBAR */}
      <Sidebar
        setPage={setPage}
        currentPage='candidates'
        darkMode={darkMode}
        showMobileMenu={showMobileMenu}
        setShowMobileMenu={setShowMobileMenu}
      />

      {/* CONTENT */}

      <div className='content-area'>

        <Header
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setShowMobileMenu={setShowMobileMenu}
        />

        {/* FILTER BAR */}
        <div className="filter-bar-modern">
          <div className="filter-info">
            <Target size={20} className="filter-icon" />
            <h3>ATS Filter</h3>
            <p>Show candidates with score above:</p>
          </div>
          <div className="filter-controls">
            <input 
              type="number" 
              min="0" 
              max="100" 
              value={minScore} 
              onChange={(e) => setMinScore(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))} 
              className="score-input-modern"
              placeholder="Min Score"
            />
            <span className="score-symbol-modern">%</span>
            
            <button 
              className="bulk-mail-btn-modern"
              onClick={handleBulkMailClick}
              disabled={filteredCandidates.length === 0}
              style={{
                marginLeft: '20px',
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: filteredCandidates.length === 0 ? 'not-allowed' : 'pointer',
                opacity: filteredCandidates.length === 0 ? 0.6 : 1,
                fontWeight: '600',
                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
              }}
            >
              <Mail size={18} />
              Send Bulk Mail ({filteredCandidates.length})
            </button>

            <button 
              className="clear-data-btn-modern"
              onClick={clearUIData}
              style={{
                marginLeft: '10px',
                padding: '10px 20px',
                background: 'rgba(99, 102, 241, 0.1)',
                color: '#6366f1',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)'}
            >
              <Trash2 size={18} />
              Clear UI
            </button>

            <button 
              className="clear-all-data-btn-modern"
              onClick={clearAllData}
              style={{
                marginLeft: '10px',
                padding: '10px 20px',
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
            >
              <Trash2 size={18} />
              Clear All Data (DB)
            </button>
          </div>
        </div>

        {/* TIMER SECTION */}
        {isTimerActive && (
          <div className="timer-section-modern" style={{
            margin: '20px 0',
            padding: '20px',
            background: darkMode ? 'rgba(15, 23, 42, 0.95)' : '#ffffff',
            borderRadius: '16px',
            border: `1px solid ${darkMode ? 'rgba(99, 102, 241, 0.2)' : '#e2e8f0'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: darkMode ? '0 8px 32px rgba(0, 0, 0, 0.3)' : '0 4px 12px rgba(0, 0, 0, 0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div className="timer-icon-container" style={{
                background: 'rgba(99, 102, 241, 0.1)',
                padding: '12px',
                borderRadius: '12px',
                color: '#6366f1'
              }}>
                <Timer size={24} className="animate-pulse" />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '14px', color: darkMode ? '#94a3b8' : '#64748b' }}>Form Responses Timer</h4>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: darkMode ? 'white' : '#1e293b', fontFamily: 'monospace' }}>
                  {formatTime(seconds)}
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleStopTimer}
              style={{
                background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
              }}
            >
              <StopCircle size={20} />
              Stop & Fetch Responses
            </button>
          </div>
        )}

        {/* CONDITIONAL TABLE RENDERING */}
        {viewMode === 'initial' ? (
          <div className='table-container'>
            <table className='candidate-table'>
              <thead>
                <tr>
                  <th>SL No</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>ATS Score</th>
                  <th>Resume</th>
                </tr>
              </thead>
              <tbody>
                {filteredCandidates.length > 0 ? (
                  filteredCandidates.map((candidate, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{candidate.name}</td>
                      <td>{candidate.email}</td>
                      <td>{candidate.phone}</td>
                      <td>
                        <div className="ats-score-pill" style={getScoreStyles(candidate.match_percentage)}>
                          {candidate.match_percentage}%
                        </div>
                      </td>
                      <td>
                        <div className="action-btns-modern">
                          <button className='view-btn-modern' onClick={() => openResume(candidate.resume_path)}>
                            <Eye size={16} /> View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan='6' className='empty-data'>No Candidates Found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className='table-container'>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={24} color="#6366f1" /> Google Form Responses
              </h2>
              <button 
                onClick={() => setViewMode('initial')}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#94a3b8',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Back to Candidates
              </button>
            </div>
            
            {isLoadingResponses ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                Fetching responses from Google Form...
              </div>
            ) : (
              <>
                <table className='candidate-table'>
                  <thead>
                    <tr>
                      <th>SL No</th>
                      <th>Name</th>
                      <th>Email Address</th>
                      <th>Phone Number</th>
                      <th>Qualification</th>
                      <th>Experience</th>
                      <th>Location</th>
                      <th>Notice Period</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formResponses.length > 0 ? (
                      formResponses.map((res, index) => (
                        <tr key={index}>
                          <td>{index + 1}</td>
                          <td>{res.name}</td>
                          <td>{res.emailAddress}</td>
                          <td>{res.phoneNumber}</td>
                          <td>{res.qualification}</td>
                          <td>{res.experience}</td>
                          <td>{res.location}</td>
                          <td>{res.noticePeriod}</td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan='8' className='empty-data'>No Responses Found</td></tr>
                    )}
                  </tbody>
                </table>
                {formResponses.length > 0 && (
                  <div className="final-round-actions">
                    <button 
                      className="btn-final-round"
                      onClick={async () => {
                        // Map form responses to match candidate structure
                        const mappedResponses = formResponses.map(res => ({
                          name: res.name,
                          email: res.emailAddress,
                          phone: res.phoneNumber,
                          qualification: res.qualification,
                          experience: res.experience,
                          location: res.location,
                          notice_period: res.noticePeriod,
                          match_percentage: 100, // Default for form candidates
                          status: 'Selected'
                        }));
                        
                        // Merge with existing candidates and move to final page
                        // Deduplicate and filter valid candidates before saving
                        let updatedCandidates = [];
                        setCandidates(prev => {
                          const combined = [...prev, ...mappedResponses];
                          const unique = Array.from(
                            new Map(
                              combined
                                .filter(c => c.email && c.email !== "Not Found" && c.email.includes('@'))
                                .map(c => [c.email.toLowerCase(), c])
                            ).values()
                          );
                          updatedCandidates = unique;
                          return unique;
                        });

                        // Save to DB
                        try {
                          await fetch('http://127.0.0.1:5000/candidates/save-bulk', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ candidates: mappedResponses })
                          });
                          
                          if (refreshData) await refreshData();
                          notify(`${mappedResponses.length} Candidates moved to Final Round!`, "success");
                          setPage('final');
                        } catch (error) {
                          console.error("Error saving moved candidates to DB:", error);
                          notify("Failed to save candidates to database.", "error");
                        }
                      }}
                    >
                      🏆 Move to Final Round
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* EMAIL PREVIEW MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="email-modal">
            <div className="modal-header">
              <h2>📧 {isBulk ? 'Bulk Email Preview' : 'Email Preview'}</h2>
              <button onClick={() => setShowModal(false)} className="close-modal">×</button>
            </div>
            
            <div className="modal-body">
              <div className="input-group">
                <label>From (HR Email):</label>
                <input 
                  type="email" 
                  value={hrEmail} 
                  onChange={(e) => setHrEmail(e.target.value)}
                  placeholder="hr@company.com"
                />
              </div>

              <div className="input-group">
                <label>To:</label>
                <input 
                  type="text" 
                  value={isBulk ? `${filteredCandidates.length} Candidates (BCC)` : selectedCandidate?.email || ''} 
                  readOnly 
                />
              </div>

              <div className="input-group">
                <label>Subject:</label>
                <input 
                  type="text" 
                  value={emailSubject} 
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label>Message:</label>
                <textarea 
                  rows="12" 
                  value={emailBody} 
                  onChange={(e) => setEmailBody(e.target.value)}
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="send-confirm-btn" onClick={confirmSendEmail}>Confirm & Send</button>
            </div>
          </div>
        </div>
      )}
    </div>

    </div>
  )
}

export default Candidates