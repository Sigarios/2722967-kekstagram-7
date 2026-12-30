const SERVER_URL = 'https://32.javascript.htmlacademy.pro/kekstagram/';
const DATA_URL = `${SERVER_URL}data`;

const getData = () =>
  fetch(DATA_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Не удалось загрузить фотографии: ${response.status}`);
      }

      return response.json();
    });

const sendData = (body, signal) =>
  fetch(SERVER_URL, {
    method: 'POST',
    body,
    signal,
  }).then((response) => {
    if (!response.ok) {
      throw new Error(`Не удалось отправить фотографию: ${response.status}`);
    }

    return response;
  });

export { getData, sendData };
