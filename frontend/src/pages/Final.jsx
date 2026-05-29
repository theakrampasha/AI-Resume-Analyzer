import { useState, useEffect, useMemo } from 'react'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import { Mail, X, Eye, Trash2 } from 'lucide-react'

const Final = ({
  darkMode,
  setDarkMode,
  setPage,
  candidates = [],
  setCandidates,
  refreshData,
  templates,
  notify,
  clearUIData,
  clearAllData,
  showMobileMenu,
  setShowMobileMenu
}) => {
  const [showModal, setShowModal] = useState(false);

  const getScoreStyles = (score) => {
    const isGreen = score >= 60;
    const color = isGreen 
      ? (darkMode ? '#00ff88' : '#16a34a') 
      : (darkMode ? '#ff4d6d' : '#dc2626');
    
    return {
      color: color,
      borderColor: darkMode ? `${color}99` : `${color}88`,
      backgroundColor: darkMode ? `${color}33` : `${color}20`,
      boxShadow: `0 4px 15px ${color}${darkMode ? '55' : '40'}`,
      fontWeight: '800'
    };
  };

  // Deduplicate candidates by email, falling back to a unique index key if email is missing
  const uniqueCandidates = useMemo(() => {
    const map = new Map();
    candidates.forEach((c, idx) => {
      // Create a unique key: use email if available, otherwise use name + index to ensure uniqueness
      const emailKey = (c.email && c.email !== "Not Found" && c.email.includes('@')) 
        ? c.email.toLowerCase() 
        : `id-${c.name || 'candidate'}-${idx}`;
      
      map.set(emailKey, c);
    });
    return Array.from(map.values());
  }, [candidates]);

  // Sort candidates: Selected > Interview > Pending > Rejected
  const sortedCandidates = useMemo(() => [...uniqueCandidates].sort((a, b) => {
    const statusOrder = { 'Selected': 1, 'Interview': 2, 'Pending': 3, 'Rejected': 4 };
    const orderA = statusOrder[a.status] || 3; // Default to Pending if unknown
    const orderB = statusOrder[b.status] || 3;
    return orderA - orderB;
  }), [uniqueCandidates]);

  const [selectedCandidateEmail, setSelectedCandidateEmail] = useState(sortedCandidates[0]?.email || null);

  // Sync selection with list changes
  useEffect(() => {
    if (sortedCandidates.length > 0) {
      if (!selectedCandidateEmail || !sortedCandidates.find(c => c.email === selectedCandidateEmail)) {
        setSelectedCandidateEmail(sortedCandidates[0].email);
      }
    } else {
      setSelectedCandidateEmail(null);
    }
  }, [sortedCandidates, selectedCandidateEmail]);

  const selectedCandidate = sortedCandidates.find(c => c.email === selectedCandidateEmail) || null;
  const [isBulk, setIsBulk] = useState(false);
  const [hrEmail, setHrEmail] = useState('heyyakrampasha@gmail.com');
  const [emailSubject, setEmailSubject] = useState("Update on your Application - Nikitha Build Tech");
  const [emailBody, setEmailBody] = useState("");
  const [currentEmailType, setCurrentEmailType] = useState("general"); // 'general', 'interview', 'offer'

  // Scheduling State
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewTime, setInterviewTime] = useState("");
  const [interviewMode, setInterviewMode] = useState("Virtual");
  const [interviewLocation, setInterviewLocation] = useState("");

  // Offer State
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [offerDept, setOfferDept] = useState("Software Engineering");
  const [offerDate, setOfferDate] = useState("");
  const [offerLocation, setOfferLocation] = useState("Bangalore");
  const [offerType, setOfferType] = useState("Full-time");
  const [offerSalary, setOfferSalary] = useState("");
  const [offerLastDate, setOfferLastDate] = useState("");

  const hasScheduled = sortedCandidates.length > 0;
  const hasInterviewed = sortedCandidates.some(c => c.status === 'Interview' || c.status === 'Hired');
  const hasOffered = sortedCandidates.some(c => c.status === 'Hired');

  const openResume = (filename) => {
    if (!filename) return

    window.open(
      `http://127.0.0.1:5000/uploads/resumes/${filename}`,
      '_blank'
    )
  }



  const handleBulkMailClick = () => {
    const rejectedCandidates = uniqueCandidates.filter(c => c.status === 'Rejected');
    if (rejectedCandidates.length === 0) {
      notify("No rejected candidates found.", "error");
      return;
    }
    setIsBulk(true);
    setCurrentEmailType('rejection');
    setSelectedCandidateEmail(null);
    const body = templates.rejection;
    setEmailBody(body);
    setEmailSubject("Update on your Application - Nikitha Build Tech");
    setShowModal(true);
  }

  const handleStatusChange = async (candidateEmail, newStatus) => {
    // Update local state first
    setCandidates(prev => prev.map(c => 
      c.email === candidateEmail ? { ...c, status: newStatus } : c
    ));

    // Update DB
    try {
      await fetch('http://127.0.0.1:5000/candidates/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: candidateEmail, status: newStatus })
      });
    } catch (error) {
      console.error("Error updating status in DB:", error);
    }
  }

  const confirmSendEmail = async () => {
    try {
      let payload = {
        subject: emailSubject,
        body: emailBody,
        isBulk: isBulk,
        cc: hrEmail
      };

      if (isBulk) {
        // Use uniqueCandidates to ensure we use the same deduplicated list as displayed
        let targetStatus = 'Selected';
        if (currentEmailType === 'rejection') targetStatus = 'Rejected';
        
        const targetCandidates = uniqueCandidates.filter(c => {
          if (targetStatus === 'Rejected') return c.status === 'Rejected';
          // For scheduling/bulk mail, include candidates explicitly marked 'Selected' 
          // OR those with a high ATS score (>=60) who haven't been rejected.
          return c.status === 'Selected' || (c.status !== 'Rejected' && (c.match_percentage || 0) >= 60);
        });

        // Filter out "Not Found" or invalid emails
        const emails = targetCandidates
          .map(c => c.email)
          .filter(e => e && e !== "Not Found" && e.includes('@'));
        
        if (emails.length === 0) {
          notify(`No candidates with valid emails found for ${targetStatus === 'Rejected' ? 'rejection' : 'scheduling'}.`, "error");
          return;
        }
        payload.to = emails;
      } else {
        if (!selectedCandidate?.email || selectedCandidate.email === "Not Found") {
          notify("Selected candidate has no valid email address.", "error");
          return;
        }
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
        notify("Email sent successfully!", "success");
        
        // Determine new status
        let newStatus = null;
        if (currentEmailType === 'offer') newStatus = 'Hired';
        else if (currentEmailType === 'interview') newStatus = 'Interview';

        // Update status in local state AND Database
        if (newStatus) {
          if (isBulk) {
            // Find which candidates were targeted for bulk mail
            let targetStatus = 'Selected';
            if (currentEmailType === 'rejection') targetStatus = 'Rejected';
            
            const targetCandidates = uniqueCandidates.filter(c => {
              if (targetStatus === 'Rejected') return c.status === 'Rejected';
              return c.status === 'Selected' || (c.status !== 'Rejected' && (c.match_percentage || 0) >= 60);
            });

            // Update each targeted candidate in DB
            for (const cand of targetCandidates) {
              await handleStatusChange(cand.email, newStatus);
            }
          } else {
            // Update single candidate in DB
            await handleStatusChange(selectedCandidate.email, newStatus);
          }
        }

        setShowModal(false);
        if (refreshData) await refreshData();
      } else {
        const err = await response.json();
        notify(`Failed to send email: ${err.error || 'Unknown error'}`, "error");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      notify("An error occurred while connecting to the mail server.", "error");
    }
  }

  const handleScheduleClick = () => {
    const selectedCandidates = uniqueCandidates.filter(c => 
      c.status === 'Selected' || (c.status !== 'Rejected' && (c.match_percentage || 0) >= 60)
    );
    if (selectedCandidates.length === 0) {
      notify("No qualified candidates found to schedule.", "error");
      return;
    }
    setShowScheduleModal(true);
  }

  const handleGenerateScheduleEmail = () => {
    if (!interviewDate || !interviewTime || !interviewLocation) {
      notify("Please fill in all interview details.", "error");
      return;
    }

    setIsBulk(true);
    setSelectedCandidateEmail(null);

    let body = templates.interview
      .replace('[Candidate Name]', 'Candidate')
      .replace('[Date]', interviewDate)
      .replace('[Time]', interviewTime)
      .replace('[Mode]', interviewMode)
      .replace('[Location]', interviewLocation);

    setEmailSubject(`Interview Invitation - ${selectedCandidate.name} - Nikitha Build Tech`);
    setEmailBody(body);
    setCurrentEmailType('interview');
    setShowScheduleModal(false);
    setShowModal(true);
  }

  const handleOfferClick = () => {
    if (!selectedCandidate) {
      notify("Please select a candidate first.", "error");
      return;
    }
    setShowOfferModal(true);
  }

  const handleGenerateOfferEmail = () => {
    if (!offerDate || !offerSalary || !offerLastDate) {
      notify("Please fill in all offer details.", "error");
      return;
    }

    let body = templates.offer
      .replace('[Candidate Name]', selectedCandidate.name || 'Candidate')
      .replace('[Department]', offerDept)
      .replace('[Joining Date]', offerDate)
      .replace('[Location]', offerLocation)
      .replace('[Type]', offerType)
      .replace('[Salary]', offerSalary)
      .replace('[Last Date]', offerLastDate);

    setEmailSubject(`Job Offer - ${selectedCandidate.name} - Nikitha Build Tech`);
    setEmailBody(body);
    setCurrentEmailType('offer');
    setShowOfferModal(false);
    setShowModal(true);
  }

  return (
    <div className='app-container'>

      <Sidebar
        setPage={setPage}
        currentPage='final'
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

        <div className='final-page-wrapper'>

          {/* TOP HEADER */}

          <div className='final-header-card'>
            <div>
              <h1>
                Welcome to the Final Round 🚀
              </h1>
              <p>
                Manage interviews,
                offers and onboarding
              </p>
            </div>
            <div className='workflow-badge'>
              Nikitha Hiring Workflow
            </div>
          </div>

          {/* PIPELINE */}

          <div className='pipeline-tabs-container'>

            <div className={`pipeline-tab ${hasScheduled ? 'active-pipeline' : ''}`}>
              1. Schedule
            </div>

            <div className={`pipeline-tab ${hasInterviewed ? 'active-pipeline' : ''}`}>
              2. Interview
            </div>

            <div className={`pipeline-tab ${hasOffered ? 'active-pipeline' : ''}`}>
              3. Offer
            </div>

          </div>

          {/* ACTIONS */}

          <div className='interview-action-card'>



            <button className='interview-btn' onClick={handleScheduleClick}>
              📅 Schedule Interview (Bulk)
            </button>

            <button className='mail-btn' onClick={handleBulkMailClick} style={{ background: '#ef4444' }}>
              📧 Mail Rejected Candidates ({candidates.filter(c => c.status === 'Rejected').length})
            </button>

            <button 
              className='clear-ui-btn' 
              onClick={clearUIData} 
              style={{ 
                background: 'rgba(99, 102, 241, 0.1)',
                color: '#6366f1',
                border: '1px solid rgba(99, 102, 241, 0.3)',
                padding: '16px 24px',
                borderRadius: '16px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)'}
            >
              <Trash2 size={18} /> Clear UI
            </button>

            <button 
              className='clear-all-btn' 
              onClick={clearAllData} 
              style={{ 
                background: 'rgba(239, 68, 68, 0.1)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                padding: '16px 24px',
                borderRadius: '16px',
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
              <Trash2 size={18} /> Clear All Data (DB)
            </button>

          </div>



          {/* TABLE */}

          <div className='table-container'>

            <table className='candidate-table'>

              <thead>

                <tr>
                  <th>SL No</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>ATS Score</th>
                  <th>Status</th>
                  <th>Decision</th>
                  <th>Resume</th>
                </tr>

              </thead>

              <tbody>

                {sortedCandidates.length > 0 ? (

                  sortedCandidates.map(
                    (
                      candidate,
                      index
                    ) => (

                      <tr
                        key={index}
                        onClick={() => setSelectedCandidateEmail(candidate.email)}
                        style={{ cursor: 'pointer', background: selectedCandidateEmail === candidate.email ? 'rgba(99, 102, 241, 0.1)' : 'transparent' }}
                      >
                        <td>{index + 1}</td>
                        <td style={{ fontWeight: 600 }}>{candidate?.name || 'Unknown'}</td>
                        <td>{candidate?.email || 'No Email'}</td>
                        <td>
                          <div className="ats-score-pill" style={getScoreStyles(candidate.match_percentage)}>
                            {candidate.match_percentage}%
                          </div>
                        </td>
                        <td>
                          <select 
                            className="status-select-modern"
                            value={candidate?.status || 'Pending'} 
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => handleStatusChange(candidate.email, e.target.value)} 
                          >
                            <option value="Pending">Pending</option>
                            <option value="Interview">Interview</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Hired">Hired</option>
                          </select>
                        </td>
                        <td>
                          {(candidate?.match_percentage || 0) >= 60 ? (
                            <span className='selected-status'>✔ Selected</span>
                          ) : (
                            <span className='rejected-status'>✘ Rejected</span>
                          )}
                        </td>
                        <td>
                          <div className="action-btns-modern">
                            <button className='view-btn-modern' onClick={(e) => { e.stopPropagation(); openResume(candidate.resume_path); }}>
                              <Eye size={16} /> View
                            </button>
                          </div>
                        </td>

                      </tr>

                    )
                  )

                ) : (

                  <tr>
                    <td
                      colSpan='7'
                      className='empty-data'
                    >
                      No Candidates Found
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

          {/* BOTTOM BUTTONS */}

          <div className='final-bottom-buttons'>

            <button className='offer-letter-btn' onClick={handleOfferClick}>
              🚀 Send Offer Letter
            </button>

          </div>

        </div>

      </div>

      {/* EMAIL PREVIEW MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="email-modal">
            <div className="modal-header">
              <h2>📧 {isBulk ? 'Bulk Email Preview' : 'Email Preview'}</h2>
              <button onClick={() => setShowModal(false)} className="close-modal"><X /></button>
            </div>

            <div className="modal-body">
              <div className="input-group">
                <label>{isBulk ? 'Recipient Count:' : 'To Candidate:'}</label>
                <input
                  type="text"
                  value={
                    isBulk 
                      ? `${candidates.filter(c => c.status === (currentEmailType === 'rejection' ? 'Rejected' : 'Selected')).length} Candidates (BCC)` 
                      : selectedCandidate?.email || ''
                  }
                  readOnly
                />
              </div>

              <div className="input-group">
                <label>CC (HR Email):</label>
                <input
                  type="email"
                  value={hrEmail}
                  onChange={(e) => setHrEmail(e.target.value)}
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
                  rows="10"
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="send-confirm-btn" onClick={confirmSendEmail}>Send Mail</button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE DETAILS MODAL */}
      {showScheduleModal && (
        <div className="modal-overlay">
          <div className="email-modal schedule-modal">
            <div className="modal-header">
              <h2>📅 Schedule Interview</h2>
              <button onClick={() => setShowScheduleModal(false)} className="close-modal"><X /></button>
            </div>
            <div className="modal-body">
              <div className="input-group">
                <label>Date:</label>
                <input 
                  type="date" 
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Time:</label>
                <input 
                  type="time" 
                  value={interviewTime}
                  onChange={(e) => setInterviewTime(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Mode:</label>
                <div className="select-wrapper" style={{ width: '100%', overflow: 'hidden' }}>
                  <select 
                    value={interviewMode}
                    onChange={(e) => setInterviewMode(e.target.value)}
                    className="modal-select"
                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid #cbd5e1' }}
                  >
                    <option value="Virtual Interview">Virtual Interview</option>
                    <option value="Face to Face Interview">Face to Face Interview</option>
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label>{interviewMode === 'Virtual Interview' ? 'Meeting Link:' : 'Location Address:'}</label>
                <input 
                  type="text" 
                  placeholder={interviewMode === 'Virtual Interview' ? 'Zoom/Meet Link' : 'Office Address'}
                  value={interviewLocation}
                  onChange={(e) => setInterviewLocation(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowScheduleModal(false)}>Cancel</button>
              <button className="send-confirm-btn" onClick={handleGenerateScheduleEmail}>Preview Email</button>
            </div>
          </div>
        </div>
      )}

      {/* OFFER DETAILS MODAL */}
      {showOfferModal && (
        <div className="modal-overlay">
          <div className="email-modal schedule-modal">
            <div className="modal-header">
              <h2>🚀 Create Offer Letter</h2>
              <button onClick={() => setShowOfferModal(false)} className="close-modal"><X /></button>
            </div>
            <div className="modal-body">
              <div className="input-group">
                <label>Department:</label>
                <input 
                  type="text" 
                  value={offerDept}
                  onChange={(e) => setOfferDept(e.target.value)}
                  placeholder="e.g. Software Engineering"
                />
              </div>
              <div className="input-group">
                <label>Joining Date:</label>
                <input 
                  type="date" 
                  value={offerDate}
                  onChange={(e) => setOfferDate(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Work Location:</label>
                <input 
                  type="text" 
                  value={offerLocation}
                  onChange={(e) => setOfferLocation(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Employment Type:</label>
                <select 
                  value={offerType}
                  onChange={(e) => setOfferType(e.target.value)}
                  className="modal-select"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'white'
                  }}
                >
                  <option value="Full-time" style={{background: '#1e1e2e'}}>Full-time</option>
                  <option value="Part-time" style={{background: '#1e1e2e'}}>Part-time</option>
                  <option value="Contract" style={{background: '#1e1e2e'}}>Contract</option>
                </select>
              </div>
              <div className="input-group">
                <label>Salary / CTC:</label>
                <input 
                  type="text" 
                  placeholder="e.g. 12 LPA"
                  value={offerSalary}
                  onChange={(e) => setOfferSalary(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Last Date to Accept:</label>
                <input 
                  type="date" 
                  value={offerLastDate}
                  onChange={(e) => setOfferLastDate(e.target.value)}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowOfferModal(false)}>Cancel</button>
              <button className="send-confirm-btn" onClick={handleGenerateOfferEmail}>Preview Offer Email</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default Final