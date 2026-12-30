const DEBOUNCE_DELAY = 500;
const ALERT_REMOVE_DELAY = 5000;
const ALERT_STYLES = {
  position: 'fixed',
  zIndex: '1000',
  top: '0',
  left: '0',
  width: '100%',
  boxSizing: 'border-box',
  padding: '15px',
  color: '#ffffff',
  fontSize: '20px',
  textAlign: 'center',
  backgroundColor: '#d22856',
};

const isEscapeKey = (evt) => evt.key === 'Escape';

const setModalVisibility = (modalElement, isVisible) => {
  modalElement.classList.toggle('hidden', !isVisible);
  document.body.classList.toggle('modal-open', isVisible);
};

const showAlert = (message) => {
  const alertElement = document.createElement('div');
  alertElement.classList.add('data-error');
  alertElement.setAttribute('role', 'alert');
  alertElement.textContent = message;
  Object.assign(alertElement.style, ALERT_STYLES);
  document.body.append(alertElement);

  setTimeout(() => {
    alertElement.remove();
  }, ALERT_REMOVE_DELAY);
};

const debounce = (callback, timeoutDelay = DEBOUNCE_DELAY) => {
  let timeoutId;

  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...args), timeoutDelay);
  };
};

export { isEscapeKey, setModalVisibility, showAlert, debounce };
