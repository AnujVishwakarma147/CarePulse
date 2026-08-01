import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { DoctorContext } from './DoctorContextValue'

const DoctorContextProvider = (props) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL || `${window.location.protocol}//${window.location.hostname}:4000`

    const [dToken, setDToken] = useState(sessionStorage.getItem('dToken') || '')
    const [appointments,setAppointments] = useState([])
    const [dashData, setDashData] = useState(false)
    const [profileData, setProfileData] = useState(false)

    useEffect(() => {
        localStorage.removeItem('dToken')
    }, [])

    const getAppointments = useCallback(async () => {

        try {

            const {data} = await axios.get(backendUrl+'/api/doctor/appointments',{headers:{dToken}})
            if(data.success){
                setAppointments(data.appointments)
            }else{
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
        }

    }, [backendUrl, dToken])

    // Confirm a pending appointment.
    const confirmAppointment = async (appointmentId) => {
        try {
            const {data} = await axios.post(backendUrl+'/api/doctor/confirm-appointment',{appointmentId},{headers:{dToken}})
            if(data.success){
                toast.success(data.message)
                getAppointments()
                getDashData()
            }else{
                toast.error(data.message)
            }
            
        } catch (error) {
            toast.error(error.message)
        }
    }

    const completeAppointment = async (appointmentId) => {

        try {

            const {data} = await axios.post(backendUrl+'/api/doctor/complete-appointment',{appointmentId},{headers:{dToken}})
            if(data.success){
                toast.success(data.message)
                getAppointments()
                getDashData()
            }else{
                toast.error(data.message)
            }
            
        } catch (error) {
            toast.error(error.message)
        }

    }

    const cancelAppointment = async (appointmentId) => {

        try {

            const {data} = await axios.post(backendUrl+'/api/doctor/cancel-appointment',{appointmentId},{headers:{dToken}})
            if(data.success){
                toast.success(data.message)
                getAppointments()
                getDashData()
            }else{
                toast.error(data.message)
            }
            
        } catch (error) {
            toast.error(error.message)
        }

    }

    const getDashData = useCallback(async () => {
        try {

            const {data} = await axios.get(backendUrl+'/api/doctor/dashboard',{headers:{dToken}})

            if(data.success){
                setDashData(data.dashData)
            } else {
                toast.error(data.message)
            }
            
        } catch (error) {
            toast.error(error.message)
        }
    }, [backendUrl, dToken])

    const getProfileData = useCallback(async () => {

        try {

            const {data} = await axios.get(backendUrl+'/api/doctor/profile',{headers:{dToken}})
            if(data.success){
                setProfileData(data.profileData)
            }
            
        } catch (error) {
            toast.error(error.message)
        }

    }, [backendUrl, dToken])

    useEffect(() => {
        if (!dToken) return undefined

        const events = new EventSource(`${backendUrl}/api/events`)
        events.onmessage = ({ data }) => {
            const event = JSON.parse(data)
            if (event.type !== 'data-changed') return
            getAppointments()
            getDashData()
            getProfileData()
        }

        return () => events.close()
    }, [backendUrl, dToken, getAppointments, getDashData, getProfileData])

    const value = {
        dToken,setDToken,
        backendUrl,
        appointments,setAppointments,
        getAppointments,
        confirmAppointment,
        completeAppointment,
        cancelAppointment,
        dashData,setDashData,
        getDashData,
        profileData,setProfileData,
        getProfileData

    }

    return (
        <DoctorContext.Provider value={value}>
            {props.children}
        </DoctorContext.Provider>
    )
}

export default DoctorContextProvider
