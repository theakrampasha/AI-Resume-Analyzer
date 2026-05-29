const CandidateCard = ({ name, score }) => {
  return (
    <div className='candidate-card'>
      <h3>{name}</h3>
      <p>ATS Score: {score}%</p>
    </div>
  )
}

export default CandidateCard