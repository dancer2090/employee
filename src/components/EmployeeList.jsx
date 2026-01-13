import React from 'react'
import './EmployeeList.css'

function EmployeeList({ employees, selectedEmployeeId, onSelectEmployee }) {
  return (
    <ul className="employee-list">
      {employees.map((employee) => (
        <li key={employee.id}>
          <button
            className={`employee-item ${
              employee.id === selectedEmployeeId ? 'active' : ''
            }`}
            onClick={() => onSelectEmployee(employee)}
            type="button"
          >
            <h3>{employee.name}</h3>
            <p>{employee.position}</p>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default EmployeeList

