import { createContext, useEffect, useState } from "react";
import axios from 'axios'
import { toast } from "react-toastify";
import { doctors as localDoctors } from "../assets/assets";


export const AppContext=createContext()


const AppContextProvider= (props) => {
    const currencySymbol = '₹'
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'
    const [doctors,setDoctors] = useState(localDoctors)
    const [token, setToken] = useState(localStorage.getItem('token') ? localStorage.getItem('token') : false)
    const [userData,setUserData] = useState(false)

    

    const getDoctorsData = async ()=> {
        try {

            const {data} = await axios.get(backendUrl + '/api/doctor/list')
            if(data.success){
                setDoctors(data.doctors)
            }else{
                setDoctors(localDoctors)
                toast.error(data.message)
            }
            
        } catch (error) {
            console.log(error)
            setDoctors(localDoctors)
        }
    }

    const loadUserProfileData= async ()=> {
        try {

            const {data} = await axios.get(backendUrl + '/api/user/get-profile',{headers:{token}})

            if(data.success){
                setUserData(data.userData)
            }else{
                // Token was rejected by the server (invalid/expired) - clear it
                // so the app doesn't keep trying to use a broken token.
                toast.error(data.message)
                localStorage.removeItem('token')
                setToken(false)
                setUserData(false)
            }
            
        } catch (error) {
            console.log(error)
            // Network/auth error on this request - also treat as invalid session
            localStorage.removeItem('token')
            setToken(false)
            setUserData(false)
            toast.error(error.response?.data?.message || error.message)
        }
    }

    const value= {
        doctors,getDoctorsData,
        currencySymbol,
        token,setToken,
        backendUrl,
        userData,setUserData,
        loadUserProfileData
    }

    useEffect(()=>{
        getDoctorsData()
    },[])

    useEffect(()=>{
       if(token){
        loadUserProfileData()
       }else{
        setUserData(false)
       }
    },[token])

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider;
