import React from 'react'
import axios from 'axios'
import { useState, useCallback } from "react";


export const SchoolContext = React.createContext(null);

const SchoolContextProvider = (props) => {

  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

const [assistances, setAssistances] = useState([]);

const fetchAssistances = useCallback(async (classID) => {
  try {
    const response = await axios.get(`${url}/api/assistances/level-class/${classID}/current-year`);
    setAssistances(response.data);
  } catch (error) {
    console.error('Error fetching class assistances');
    setAssistances([]); 
  }
}, [url]);

  const contextValue = {
    assistances,
    fetchAssistances
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {props.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;
