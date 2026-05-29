import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import { FileCode, Save, RefreshCw, Info } from 'lucide-react'
import { useState } from 'react'

const Templates = ({
  darkMode,
  setDarkMode,
  setPage,
  templates,
  setTemplates,
  notify,
  showMobileMenu,
  setShowMobileMenu
}) => {
  const [activeTab, setActiveTab] = useState('interview');
  const [localInterview, setLocalInterview] = useState(templates.interview);
  const [localOffer, setLocalOffer] = useState(templates.offer);
  const [localGoogleForm, setLocalGoogleForm] = useState(templates.googleForm);
  const [localRejection, setLocalRejection] = useState(templates.rejection);

  const handleSave = async () => {
    const updatedTemplates = {
      interview: localInterview,
      offer: localOffer,
      googleForm: localGoogleForm,
      rejection: localRejection
    };

    setTemplates(updatedTemplates);

    try {
      const response = await fetch('http://127.0.0.1:5000/templates/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTemplates)
      });
      
      if (response.ok) {
        notify("Templates saved to database successfully!", "success");
      } else {
        notify("Failed to save templates to database.", "error");
      }
    } catch (error) {
      console.error("Error saving templates to DB:", error);
      notify("Error connecting to database.", "error");
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset templates to default?")) {
      const defaults = {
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
      };
      setLocalInterview(defaults.interview);
      setLocalOffer(defaults.offer);
      setLocalGoogleForm(defaults.googleForm);
      setLocalRejection(defaults.rejection);
      setTemplates(defaults);
    }
  };

  return (
    <div className='app-container'>
      <Sidebar
        setPage={setPage}
        currentPage='templates'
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

        <div className='templates-page-wrapper'>
          <div className='final-header-card'>
            <div>
              <h1>📝 Email Templates</h1>
              <p>Customize the automated emails sent to candidates</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleReset} className='reset-btn' style={{
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#94a3b8',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '10px 20px',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <RefreshCw size={18} /> Reset Defaults
              </button>
              <button onClick={handleSave} className='save-btn' style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                color: 'white',
                border: 'none',
                padding: '10px 25px',
                borderRadius: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 'bold',
                boxShadow: '0 4px 15px rgba(99, 102, 241, 0.3)'
              }}>
                <Save size={18} /> Save All Templates
              </button>
            </div>
          </div>

          <div className='template-editor-container' style={{
            background: darkMode ? 'rgba(15, 23, 42, 0.6)' : '#ffffff',
            border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.08)' : '#e2e8f0'}`,
            borderRadius: '24px',
            overflow: 'hidden',
            boxShadow: darkMode ? 'none' : '0 10px 30px rgba(0, 0, 0, 0.05)'
          }}>
            <div className='template-tabs'>
              <button 
                onClick={() => setActiveTab('interview')}
                style={{
                  padding: '12px 24px',
                  background: activeTab === 'interview' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  color: activeTab === 'interview' ? '#6366f1' : (darkMode ? '#94a3b8' : '#64748b'),
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                📅 Interview Invitation
              </button>
              <button 
                onClick={() => setActiveTab('offer')}
                style={{
                  padding: '12px 24px',
                  background: activeTab === 'offer' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  color: activeTab === 'offer' ? '#6366f1' : (darkMode ? '#94a3b8' : '#64748b'),
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                🚀 Offer Letter
              </button>
              <button 
                onClick={() => setActiveTab('googleForm')}
                style={{
                  padding: '12px 24px',
                  background: activeTab === 'googleForm' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  color: activeTab === 'googleForm' ? '#6366f1' : (darkMode ? '#94a3b8' : '#64748b'),
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                📝 Google Form
              </button>
              <button 
                onClick={() => setActiveTab('rejection')}
                style={{
                  padding: '12px 24px',
                  background: activeTab === 'rejection' ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  color: activeTab === 'rejection' ? '#6366f1' : (darkMode ? '#94a3b8' : '#64748b'),
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
              >
                ✖ Rejection Mail
              </button>
            </div>

            <div className='editor-content' style={{ padding: '30px' }}>
              <div style={{ 
                marginBottom: '20px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '10px', 
                color: '#6366f1', 
                background: 'rgba(99, 102, 241, 0.05)', 
                padding: '12px', 
                borderRadius: '12px', 
                fontSize: '14px',
                border: '1px solid rgba(99, 102, 241, 0.1)'
              }}>
                <Info size={18} />
                <span>Use brackets like <b>[Candidate Name]</b> or <b>[Salary]</b> as placeholders. They will be auto-filled when sending.</span>
              </div>

              <textarea
                value={activeTab === 'interview' ? localInterview : activeTab === 'offer' ? localOffer : activeTab === 'rejection' ? localRejection : localGoogleForm}
                onChange={(e) => {
                  if (activeTab === 'interview') setLocalInterview(e.target.value);
                  else if (activeTab === 'offer') setLocalOffer(e.target.value);
                  else if (activeTab === 'rejection') setLocalRejection(e.target.value);
                  else setLocalGoogleForm(e.target.value);
                }}
                style={{
                  width: '100%',
                  height: '450px',
                  background: darkMode ? 'rgba(0, 0, 0, 0.3)' : '#ffffff',
                  border: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : '#e2e8f0'}`,
                  borderRadius: '16px',
                  padding: '25px',
                  color: darkMode ? 'white' : '#1e293b',
                  fontSize: '15px',
                  lineHeight: '1.6',
                  fontFamily: 'monospace',
                  outline: 'none',
                  resize: 'none',
                  boxShadow: darkMode ? 'none' : 'inset 0 2px 4px rgba(0, 0, 0, 0.05)'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Templates;
