import React from 'react'
import axios from 'axios'
import { useState } from 'react';

export const SchoolContext = React.createContext(null);

const SchoolContextProvider = (props) => {
  
  const [studentClasses, setStudentClasses] = useState(null);
  const fetchStudentClasses = async (studentId) => {
    try {
      const response = await axios.get(`http://localhost:4000/api/students/tuition-grades/${studentId}`);
      setStudentClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching student classes:', error);
    }
  };

  const contextValue = {
    studentClasses,
    fetchStudentClasses
  };

  return (
    <SchoolContext.Provider value={contextValue}>
      {props.children}
    </SchoolContext.Provider>
  );
};

export default SchoolContextProvider;
