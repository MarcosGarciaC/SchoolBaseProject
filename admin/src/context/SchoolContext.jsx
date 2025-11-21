import React from 'react'
import axios from 'axios'
import { useState, useEffect, createContext, useCallback } from 'react'

export const SchoolContext = createContext(null);

const SchoolContextProvider = (prop) => {
  const url = import.meta.env.VITE_LOCAL_HOST_API_URL;

  const [gender, setGenders] = useState([]);
  const fetchGenders = useCallback(async() => {
    try {
      const response = await axios.get(`${url}/api/students/gender-count`);
      setGenders(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching genders:', error);
      setGenders([]);
      return [];
    }
  }, [url]);

  const contextValue = {
    gender,
    fetchGenders    
  };
  
  return (
    <SchoolContext.Provider value={contextValue}>
      {prop.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;