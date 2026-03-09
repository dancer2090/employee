import React from 'react'
import PropTypes from 'prop-types'
import './EmployeeDetails.css'

function EmployeeDetails({ employee, startDate, endDate, onEditJson }) {
  const formatDateForUrl = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const day = date.getDate()
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const month = months[date.getMonth()]
    const year = date.getFullYear().toString().slice(-2)
    return `${day}/${month}/${year}`
  }

  const getJiraReportUrl = () => {
    if (!startDate || !endDate || !employee?.id) return '#'
    
    const formattedStartDate = formatDateForUrl(startDate)
    const formattedEndDate = formatDateForUrl(endDate)
    
    const baseUrl = 'https://jira.dev.local/jira/secure/ConfigureReport.jspa'
    const params = [
      `startDate=${encodeURIComponent(formattedStartDate)}`,
      `endDate=${encodeURIComponent(formattedEndDate)}`,
      `targetUser=${encodeURIComponent(employee.id)}`,
      'selectedProjectId=11408',
      'reportKey=com.atlassian.plugins.apriorit.jira-apriorit-report-plugin%3Auserassessmentreport',
      'atl_token=B5O1-F5Z0-L2K7-RYJT_d0b106eebab83820a9a9cde8814f6ad4b55e55d8_lin',
      'Next=Next'
    ].join('&')

    return `${baseUrl}?${params}`
  }

  const projects = employee.projects || []
  const projectsCount = projects.length

  return (
    <div className="employee-details">
      <div className="employee-header">
        <div className="employee-header-top">
          <h2>{employee.name}</h2>
          {onEditJson && (
            <button
              type="button"
              className="employee-edit-button"
              onClick={() => onEditJson(employee)}
            >
              Edit JSON
            </button>
          )}
        </div>
        <div className="position">{employee.position}</div>
        <div className="department">Отдел: {employee.department}</div>
        {employee.status && (
          <div className="status">
            <span className="status-label">Status:</span>
            <span className={`status-value status-${employee.status}`}>
              {employee.status}
            </span>
          </div>
        )}
        {employee.workload && (
          <div className="workload">
            <span className="workload-label">Workload:</span>
            <span className="workload-value">{employee.workload}</span>
          </div>
        )}
        <a 
          href={getJiraReportUrl()} 
          target="_blank" 
          rel="noopener noreferrer"
          className="jira-report-link"
        >
          User assessment report
        </a>
      </div>
      {projects.length > 0 && (
        <div className="projects-section">
          <h3>Проекты</h3>
          <div className="projects-list">
          {projects.map((project) => (
              <div key={project.name} className="project-card">
                <div className="project-name">{project.name}</div>
                <div className="project-roles">
                  {project.pm && project.pm.length > 0 && (
                    <div className="project-role">
                      <span className="role-label">PM:</span>
                      <span className="role-value">{project.pm.join(', ')}</span>
                    </div>
                  )}
                  {project.dm && project.dm.length > 0 && (
                    <div className="project-role">
                      <span className="role-label">DM:</span>
                      <span className="role-value">{project.dm.join(', ')}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="metrics-section">
        <h3>Метрики эффективности</h3>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-label">Проектов</div>
            <div className="metric-value">{projectsCount}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmployeeDetails

EmployeeDetails.propTypes = {
  employee: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
    email: PropTypes.string,
    position: PropTypes.string,
    department: PropTypes.string,
    status: PropTypes.string,
    workload: PropTypes.string,
    projects: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
        pm: PropTypes.arrayOf(PropTypes.string),
        dm: PropTypes.arrayOf(PropTypes.string),
      })
    ),
  }),
  startDate: PropTypes.string,
  endDate: PropTypes.string,
  onEditJson: PropTypes.func,
}

