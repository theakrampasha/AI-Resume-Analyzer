import { useState, useEffect, lazy, Suspense } from 'react'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Candidates = lazy(() => import('./pages/Candidates'))
const Final = lazy(() => import('./pages/Final'))
const History = lazy(() => import('./pages/History'))
const Templates = lazy(() => import('./pages/Templates'))

import Notification from './components/Notification'
import './index.css'

function App() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved !== null ? JSON.parse(saved) : true
  })

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
  }, [darkMode])

  const [page, setPage] = useState(() => {
    return localStorage.getItem('currentPage') || 'dashboard'
  })

  useEffect(() => {
    localStorage.setItem('currentPage', page)
  }, [page])

  const [candidates, setCandidates] = useState([])

  const fetchCandidates = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/candidates');
      if (response.ok) {
        const data = await response.json();
        if (data && Array.isArray(data)) {
          setCandidates(data);
        }
      }
    } catch (error) {
      console.error("Error fetching candidates from DB:", error);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/templates');
      if (response.ok) {
        const data = await response.json();
        if (Object.keys(data).length > 0) {
          setTemplates(prev => ({ ...prev, ...data }));
        }
      }
    } catch (error) {
      console.error("Error fetching templates from DB:", error);
    }
  };

  const clearAllData = async () => {
    if (!window.confirm("Are you sure you want to clear ALL candidate data and uploaded files? This cannot be undone.")) {
      return false;
    }

    try {
      const response = await fetch('http://127.0.0.1:5000/candidates/clear', {
        method: 'POST'
      });
      if (response.ok) {
        setCandidates([]);
        notify("All data and files cleared successfully!", "success");
        return true;
      } else {
        notify("Failed to clear data.", "error");
        return false;
      }
    } catch (error) {
      console.error("Error clearing data:", error);
      notify("An error occurred while clearing data.", "error");
      return false;
    }
  };

  const clearUIData = () => {
    setCandidates([]);
    notify("UI results cleared. Data remains in database.", "success");
  };

  useEffect(() => {
    fetchCandidates();
    fetchTemplates();
  }, []);

  const [notification, setNotification] = useState(null);
  const notify = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const [templates, setTemplates] = useState({
    interview: `Dear [Candidate Name],

Thank you for your interest in the position at Nikitha Build Tech.

We are pleased to inform you that you have been shortlisted for the next stage of our hiring process. We would like to invite you to attend an interview as per the details below:

Interview Details:

- Date: [Date]
- Time: [Time]
- Mode: [Mode]
- Location / Meeting Link: [Location]

During the interview, we will discuss your experience, skills, and how you can contribute to our team.

Kindly confirm your availability by replying to this email.

We look forward to speaking with you.

Best regards,
Sreelakshmi
HR
Nikitha Build Tech`,
    offer: `Dear [Candidate Name],

We are pleased to extend an offer of employment to you at Nikitha Build Tech.

Based on your skills and experience, we believe you will be a valuable addition to our team. Please find the details of your employment below:

Offer Details:

- Department: [Department]  
- Joining Date: [Joining Date]  
- Work Location: [Location]  
- Employment Type: [Type]  
- Salary / CTC: [Salary]  

This offer is contingent upon successful completion of all pre-employment formalities.

Kindly confirm your acceptance of this offer by replying to this email on or before [Last Date].

We look forward to working together.

Best regards,  
Sreelakshmi  
HR  
Nikitha Build Tech`,
    googleForm: `Dear [Candidate Name],

Greetings from Nikitha Build Tech.

We are pleased to inform you that your profile has been shortlisted for potential opportunities with us.

To proceed further, we kindly request you to confirm your interest by filling out the Google Form linked below:

https://docs.google.com/forms/d/e/1FAIpQLSeCVK3n-kkMntiUUBHa-OsFYDOysw4fcjnrbs67B2DQ9jzwag/viewform?usp=publish-editor

This will help us understand your availability and interest in the role. We request you to complete the form at your earliest convenience.

If you have any questions or need further clarification, please feel free to reply to this email.

We look forward to your response.

Best regards,
Sreelakshmi
HR
Nikitha Build Tech Bangalore
9123456789`,
    rejection: `Dear candidate,

Thank you for taking the time to apply for the position with our organization and for your interest in being a part of our team.

After careful consideration, we regret to inform you that we will not be moving forward with your application at this time. We had a strong pool of candidates, and the decision was not easy.

We truly appreciate your effort and interest in our company. We encourage you to apply again in the future for roles that match your skills and experience.

Wishing you all the best in your job search and future endeavors.

Warm regards,
HR
Nikitha build Tech`
  });

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-theme')
      document.body.classList.remove('light-theme')
    } else {
      document.body.classList.add('light-theme')
      document.body.classList.remove('dark-theme')
    }
  }, [darkMode])

  const LoadingFallback = () => (
    <div className="loading-screen" style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: darkMode ? '#0f172a' : '#f8fafc',
      color: darkMode ? '#6366f1' : '#4f46e5'
    }}>
      <div className="loader">Loading Nikitha Build Tech...</div>
    </div>
  )

  return (
    <Suspense fallback={<LoadingFallback />}>
      {/* Mobile Sidebar Overlay */}
      <div 
        className="sidebar-overlay" 
        onClick={() => setShowMobileMenu(false)}
      ></div>

      {page === 'dashboard' && (
        <Dashboard
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setPage={setPage}
          candidates={candidates}
          setCandidates={setCandidates}
          notify={notify}
          clearAllData={clearAllData}
          refreshData={fetchCandidates}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
        />
      )}

      {page === 'candidates' && (
        <Candidates
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setPage={setPage}
          candidates={candidates}
          setCandidates={setCandidates}
          templates={templates}
          notify={notify}
          refreshData={fetchCandidates}
          clearUIData={clearUIData}
          clearAllData={clearAllData}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
        />
      )}

      {page === 'final' && (
        <Final
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setPage={setPage}
          candidates={candidates}
          setCandidates={setCandidates}
          refreshData={fetchCandidates}
          templates={templates}
          notify={notify}
          clearUIData={clearUIData}
          clearAllData={clearAllData}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
        />
      )}

      {page === 'history' && (
        <History
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setPage={setPage}
          candidates={candidates}
          refreshData={fetchCandidates}
          notify={notify}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
        />
      )}

      {page === 'templates' && (
        <Templates
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          setPage={setPage}
          templates={templates}
          setTemplates={setTemplates}
          notify={notify}
          showMobileMenu={showMobileMenu}
          setShowMobileMenu={setShowMobileMenu}
        />
      )}

      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}
    </Suspense>
  )
}

export default App