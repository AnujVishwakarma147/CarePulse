import { createContext } from "react";

const AdminContext=createContext();

const AppContextProvider= (props)=>{
 return(
    <AppContextProvider value={}>
        {props.children}
    </AppContextProvider>
 )
}

export default AppContextProvider;