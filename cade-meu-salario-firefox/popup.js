const api = typeof browser !== 'undefined' ? browser : chrome;

function calculateHourlyRate(salary, hoursPerWeek) {
  const weeksPerYear = 52;
  const monthsPerYear = 12;
  const yearlyRate = salary * monthsPerYear;
  return yearlyRate / (hoursPerWeek * weeksPerYear);
}

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { 
    style: 'currency', 
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function updateDisplay() {
  const salary = parseFloat(document.getElementById('salary').value) || 0;
  const hoursPerWeek = parseFloat(document.getElementById('hoursPerWeek').value) || 44;
  
  const hourlyRate = calculateHourlyRate(salary, hoursPerWeek);
  document.getElementById('hourlyRate').textContent = formatCurrency(hourlyRate);
}

function showStatus(message, isError = false) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = 'status ' + (isError ? 'error' : 'success');
  setTimeout(() => { status.className = 'status'; }, 2500);
}

function save() {
  const salary = parseFloat(document.getElementById('salary').value);
  const hoursPerWeek = parseFloat(document.getElementById('hoursPerWeek').value) || 44;
  const enabled = document.getElementById('enabled').checked;
  
  if (!salary || salary <= 0) {
    showStatus('Digite um salário válido', true);
    return;
  }
  
  const hourlyRate = calculateHourlyRate(salary, hoursPerWeek);
  
  api.storage.local.set({
    salary, hoursPerWeek, hourlyRate, enabled, currency: 'BRL'
  }, () => {
    showStatus('Salvo! Atualize as páginas.');
  });
}

function load() {
  api.storage.local.get(['salary', 'hoursPerWeek', 'enabled'], (r) => {
    if (r.salary) document.getElementById('salary').value = r.salary;
    if (r.hoursPerWeek) document.getElementById('hoursPerWeek').value = r.hoursPerWeek;
    if (r.enabled !== undefined) document.getElementById('enabled').checked = r.enabled;
    updateDisplay();
  });
}

document.addEventListener('DOMContentLoaded', load);
document.getElementById('save').addEventListener('click', save);
document.getElementById('enabled').addEventListener('change', () => {
  const enabled = document.getElementById('enabled').checked;
  api.storage.local.set({ enabled }, () => {
    showStatus(enabled ? 'Ativado!' : 'Desativado');
  });
});

['salary', 'hoursPerWeek'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateDisplay);
});
