import { createContext, useEffect, useState } from "react";
import {doctors} from "../assets/assets";

export const AppContext=createContext()


const AppContextProvider= (props) => {

    const updatedDoctors = doctors.map(doc => ({
    ...doc,
    available: true 
  }));

  const currencySymbol = '$';

    const value={
        doctors: updatedDoctors,
        currencySymbol,
    }
    
    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider;