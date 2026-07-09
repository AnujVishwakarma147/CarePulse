import { createContext } from "react";

const DoctorContext=createContext();

const DoctorContextProvider= (props)=>{
 return(
    <DoctorContextProvider value={}>
        {props.children}
    </DoctorContextProvider>
 )
}

export default DoctorContextProvider;