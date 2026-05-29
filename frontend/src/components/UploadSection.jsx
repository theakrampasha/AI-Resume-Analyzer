import { useState } from 'react'
import axios from 'axios'
import { Search } from 'lucide-react'

const UploadSection = ({
  darkMode,
  setCandidates,
  setPage,
  jobTitle,
  setJobTitle,
  jobDescription,
  setJobDescription,
  jdFile,
  setJdFile,
  resumeFiles,
  setResumeFiles,
  refreshData
}) => {

  const [loading, setLoading] = useState(false)

  const handleResumeChange = (e) => {
    const newFiles = Array.from(e.target.files);
    // Append new files while filtering out potential duplicates by name
    setResumeFiles(prev => {
      const existingNames = new Set(prev.map(f => f.name));
      const filteredNew = newFiles.filter(f => !existingNames.has(f.name));
      return [...prev, ...filteredNew];
    });
  }

  const removeResume = (index) => {
    setResumeFiles(prev => prev.filter((_, i) => i !== index));
  }

  const handleJDFile = (e) => {
    setJdFile(e.target.files[0])
  }

  const handleAnalyze = async () => {
    try {
      if (resumeFiles.length === 0) {
        alert('Please upload resumes')
        return
      }

      if (!jobTitle.trim() && !jobDescription.trim() && !jdFile) {
        alert('Please provide Job Details (Title, Description or File)')
        return
      }

      setLoading(true)
      const formData = new FormData()

      resumeFiles.forEach((file) => {
        formData.append('resumes', file)
      })

      if (jdFile) {
        formData.append('jd_file', jdFile)
      }

      formData.append('job_title', jobTitle)
      formData.append('job_description', jobDescription)

      const response = await axios.post(
        'http://127.0.0.1:5000/analyze',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )

      if (refreshData) await refreshData();
      setPage('candidates');

    } catch (error) {
      console.log(error)
      alert('Error analyzing resumes')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='upload-wrapper-modern'>
      {/* LEFT SIDE: JD */}
      <div className='upload-card-modern'>
        <div className='jd-header-modern'>
          <h2>📑 Job Details</h2>
        </div>

        <div className='jd-upload-box-modern'>
          <label htmlFor='jdUpload' className='jd-upload-btn-modern'>
            Upload JD File (Optional)
          </label>
          <input
            id='jdUpload'
            type='file'
            accept='.pdf,.txt,.doc,.docx'
            onChange={handleJDFile}
            hidden
          />
          {jdFile && (
            <div className='jd-file-selected-modern'>
              ✅ {jdFile.name}
            </div>
          )}
        </div>

        <textarea
          className='jd-textarea-modern'
          placeholder='Or paste job description here...'
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
      </div>

      {/* RIGHT SIDE: RESUMES */}
      <div className='upload-card-modern'>
        <h2>📁 Upload Resumes</h2>

        <label className='upload-dropzone-modern'>
          <input
            type='file'
            multiple
            accept='.pdf,.doc,.docx'
            onChange={handleResumeChange}
            hidden
          />
          <div className='dropzone-content-modern'>
            <div className='upload-icon-modern'>☁️</div>
            <h3>Drag & Drop or Click</h3>
            <p>Select Multiple PDF/DOCX Resumes</p>
          </div>
        </label>

        {resumeFiles.length > 0 && (
          <div className='selected-files-list-modern'>
            <h4>Selected ({resumeFiles.length})</h4>
            <div className='file-chips-container-modern'>
              {resumeFiles.map((file, idx) => (
                <div key={idx} className='file-chip-modern'>
                  <span className='file-icon-modern'>📄</span>
                  <span className='file-name-modern'>{file.name}</span>
                  <button
                    className='remove-file-btn-modern'
                    onClick={(e) => {
                      e.preventDefault();
                      removeResume(idx);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ACTION BUTTON */}
      <div className="analyze-action-container-modern">
        <button
          className='analyze-btn-modern'
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading ? (
            <span className="loader-inline-modern">Processing Resumes...</span>
          ) : (
            `Analyze ${resumeFiles.length > 0 ? resumeFiles.length : ''} Resumes`
          )}
        </button>
      </div>
    </div>
  )
}

export default UploadSection