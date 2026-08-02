import { useCallback, useEffect, useState } from "react";
import axios from 'axios'
import { toast } from "react-toastify";
import { AppContext } from './AppContextValue'


const AppContextProvider= (props) => {
    const currencySymbol = '₹'
    const backendUrl = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:4000`
    // Do not render fallback doctor data before the API has returned. The local
    // records do not always contain `available`, which caused a false "Booked"
    // badge to flash on every reload.
    const [doctors,setDoctors] = useState([])
    const [doctorsError, setDoctorsError] = useState('')
    const [token, setToken] = useState(localStorage.getItem('userSession') === 'active' ? 'cookie' : false)
    const [userData,setUserData] = useState(false)
    const [pendingRequests, setPendingRequests] = useState(0)
    const [dataVersion, setDataVersion] = useState(0)

    

    const getDoctorsData = useCallback(async ()=> {
        setPendingRequests(count => count + 1)
        try {

            const {data} = await axios.get(backendUrl + '/api/doctor/list')
            if(data.success){
                setDoctors(data.doctors)
                setDoctorsError('')
            }else{
                setDoctors([])
                setDoctorsError(data.message || 'Unable to load doctors')
                toast.error(data.message)
            }
            
        } catch {
            setDoctors([])
            setDoctorsError('Unable to load doctors. Check your connection and retry.')
        } finally {
            setPendingRequests(count => Math.max(0, count - 1))
        }
    }, [backendUrl])

    const loadUserProfileData= useCallback(async ()=> {
        setPendingRequests(count => count + 1)
        try {

            const {data} = await axios.get(backendUrl + '/api/user/get-profile',{headers:{token}})

            if(data.success){
                setUserData(data.userData)
            }else{
                toast.error(data.message)
            }
            
        } catch (error) {
            // A backend restart or temporary network outage must not sign the user
            // out. Only a verified 401 response invalidates the saved session.
            if (error.response?.status === 401) {
                localStorage.removeItem('userSession')
                setToken(false)
                setUserData(false)
                toast.error(error.response?.data?.message || 'Session expired. Please login again.')
            }
        } finally {
            setPendingRequests(count => Math.max(0, count - 1))
        }
    }, [backendUrl, token])

    const value= {
        doctors,getDoctorsData,doctorsError,
        currencySymbol,
        token,setToken,
        backendUrl,
        userData,setUserData,
        loadUserProfileData,
        isLoading: pendingRequests > 0,
        dataVersion
    }

    useEffect(()=>{
        getDoctorsData()
    },[getDoctorsData])

    useEffect(()=>{
       if(token){
        loadUserProfileData()
       }else{
        setUserData(false)
       }
    },[loadUserProfileData, token])

    useEffect(() => {
        if (!token) return undefined

        const refreshProfile = () => loadUserProfileData()
        window.addEventListener('online', refreshProfile)
        window.addEventListener('focus', refreshProfile)

        return () => {
            window.removeEventListener('online', refreshProfile)
            window.removeEventListener('focus', refreshProfile)
        }
    }, [loadUserProfileData, token])

    useEffect(() => {
        const events = new EventSource(`${backendUrl}/api/events`)
        events.onmessage = ({ data }) => {
            const event = JSON.parse(data)
            if (event.type !== 'data-changed') return

            setDataVersion(version => version + 1)
            getDoctorsData()
            if (token) loadUserProfileData()
        }

        return () => events.close()
    }, [backendUrl, getDoctorsData, loadUserProfileData, token])

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider;
