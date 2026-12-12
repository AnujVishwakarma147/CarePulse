import { useContext } from 'react'
import { AppContext } from '../context/AppContextValue'

const DoctorImage = ({ doctor, ...imageProps }) => {
  const { backendUrl } = useContext(AppContext)
  if (!doctor?._id) return null
  const imageSrc = `${backendUrl}/api/doctor/${doctor._id}/image`

  return <img {...imageProps} src={imageSrc} loading="lazy" decoding="async" onError={event => { event.currentTarget.style.visibility = 'hidden' }} alt={imageProps.alt || doctor?.name || 'Doctor'} />
}

export default DoctorImage
