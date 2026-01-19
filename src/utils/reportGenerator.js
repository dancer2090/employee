const capitalizeFirst = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const formatWorkloadText = (employee) => {
  const workload = employee.workload || ''
  const status = employee.status || ''
  
  let statusText = ''
  if (status) {
    const statusMap = {
      'paid': 'Paid',
      'backup': 'Backup',
      'notpaid': 'Not Paid',
      'partiallypaid': 'Partially Paid'
    }
    statusText = statusMap[status.toLowerCase()] || capitalizeFirst(status)
  }
  
  // Default: list projects with workload
  return `Workload - ${workload}. ${statusText ? statusText + '.' : ''}`
}

const generateReportStructure = async (employees, formatters) => {
  const lines = []
  const { formatHeading1, formatHeading2, formatBold, formatStrategyGoals } = formatters
  
  lines.push('')
  lines.push(formatHeading1('1. DM activities'))
  lines.push('')

  // Load projects and filter by DM
  try {
    const projectsResponse = await fetch('/projects.json')
    const projects = await projectsResponse.json()
    const dmProjects = projects.filter(p => p.dm === 'ivan.ivaneichyk')

    dmProjects.forEach((project, projectIndex) => {
      // Project name (bold)
      lines.push(formatBold(project.name))
      
      // Employees
      project.employees.forEach(employee => {
        lines.push(`${employee.name}:`)
      })

      // Empty line between projects (except last)
      if (projectIndex < dmProjects.length - 1) {
        lines.push('')
      }
    })
  } catch (error) {
    console.error('Ошибка загрузки проектов:', error)
  }

  // Empty line before employees section
  lines.push('')
  lines.push('')
  lines.push(formatHeading1('2. Team - Front&Back'))
  lines.push('')

  employees.forEach((employee, index) => {
    // Name (bold)
    lines.push(formatBold(employee.name))
    
    // Position
    lines.push(employee.position)
    
    // Projects list
    const projects = employee.projects || []
    if (projects.length > 0) {
      const projectNames = projects.map(p => p.name).join(', ')
      lines.push(projectNames)
    } else {
      lines.push('')
    }
    
    // SEP (empty as requested)
    lines.push('SEP: ')
    
    // Workload information
    const workloadText = formatWorkloadText(employee)
    lines.push(workloadText)
    
    // Empty line between employees (except last)
    if (index < employees.length - 1) {
      lines.push('')
    }
  })

  lines.push('')
  lines.push('')
  lines.push(formatHeading2('3. Ivan Ivaneichyk'))
  lines.push(formatStrategyGoals('Strategy goals:'))

  return lines
}

export const generateReportLines = async (employees) => {
  return generateReportStructure(employees, {
    formatHeading1: (text) => text,
    formatHeading2: (text) => text,
    formatBold: (text) => text,
    formatStrategyGoals: (text) => text
  })
}

export const generateReportHtmlLines = async (employees) => {
  return generateReportStructure(employees, {
    formatHeading1: (text) => `<h2>${text}</h2>`,
    formatHeading2: (text) => `<h2>${text}</h2>`,
    formatBold: (text) => `<b>${text}</b>`,
    formatStrategyGoals: (text) => `<b>${text}</b>`
  })
}
