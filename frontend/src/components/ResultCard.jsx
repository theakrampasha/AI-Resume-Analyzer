const ResultCard = ({ title, value }) => {
  return (
    <div className='result-box'>
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  )
}

export default ResultCard